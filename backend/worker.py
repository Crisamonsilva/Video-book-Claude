# Background Worker - Processes AI jobs from Redis queue
# This handles the actual video generation pipeline

import asyncio
import json
import logging
import os
import sys
from datetime import datetime
import aioredis
from sqlalchemy import create_engine, update
from sqlalchemy.orm import sessionmaker
import traceback

# Add parent directory to path to import modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from ai_processor import ai_processor, BookContent, VideoScene
from main import Project, User, Base
from video_processor import VideoProcessor

# Configuration
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://book2video_user:secure_local_password_123@localhost:5432/book2video_real")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
MAX_CONCURRENT_JOBS = int(os.getenv("MAX_CONCURRENT_JOBS", "5"))

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class BookVideoWorker:
    """Background worker that processes book-to-video jobs"""
    
    def __init__(self):
        self.redis_client = None
        self.db_engine = create_engine(DATABASE_URL)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.db_engine)
        self.video_processor = VideoProcessor()
        self.running = False
        self.active_jobs = set()
        
    async def start(self):
        """Start the worker process"""
        try:
            # Connect to Redis
            self.redis_client = await aioredis.from_url(REDIS_URL)
            logger.info("✅ Connected to Redis")
            
            # Test database connection
            with self.db_engine.connect() as conn:
                conn.execute("SELECT 1")
            logger.info("✅ Connected to Database")
            
            self.running = True
            logger.info("🚀 BookVideo Worker started successfully!")
            
            # Start processing loop
            await self._processing_loop()
            
        except Exception as e:
            logger.error(f"❌ Worker startup failed: {e}")
            await self.stop()
    
    async def stop(self):
        """Stop the worker process"""
        self.running = False
        if self.redis_client:
            await self.redis_client.close()
        logger.info("🛑 BookVideo Worker stopped")
    
    async def _processing_loop(self):
        """Main processing loop"""
        logger.info("🔄 Starting processing loop...")
        
        while self.running:
            try:
                # Check if we can take more jobs
                if len(self.active_jobs) >= MAX_CONCURRENT_JOBS:
                    await asyncio.sleep(5)
                    continue
                
                # Get job from queue (blocking with timeout)
                job_data = await self.redis_client.brpop("processing_queue", timeout=10)
                
                if job_data:
                    queue_name, job_json = job_data
                    job = json.loads(job_json.decode('utf-8'))
                    
                    # Process job in background
                    task = asyncio.create_task(self._process_job(job))
                    self.active_jobs.add(task)
                    
                    # Clean up completed tasks
                    self.active_jobs = {t for t in self.active_jobs if not t.done()}
                
                else:
                    # No jobs available, short sleep
                    await asyncio.sleep(2)
                
            except asyncio.CancelledError:
                logger.info("Processing loop cancelled")
                break
            except Exception as e:
                logger.error(f"Error in processing loop: {e}")
                await asyncio.sleep(5)  # Back off on error
    
    async def _process_job(self, job: dict):
        """Process a single video generation job"""
        project_id = job.get("project_id")
        
        try:
            logger.info(f"📋 Starting job for project {project_id}")
            
            # Update project status
            await self._update_project_status(project_id, "processing", {
                "processing_started_at": datetime.utcnow(),
                "error_message": None
            })
            
            # Get project details from database
            project = await self._get_project(project_id)
            if not project:
                raise Exception(f"Project {project_id} not found")
            
            # Step 1: Extract text from uploaded file
            logger.info(f"📖 Extracting text from {project['file_path']}")
            book_content = await ai_processor.extract_text_from_file(project['file_path'])
            
            # Step 2: Generate video scenes using AI
            logger.info(f"🤖 Generating video scenes...")
            processing_result = await ai_processor.generate_video_scenes(
                book_content=book_content,
                target_duration_minutes=project['target_duration_minutes'],
                visual_style=project['visual_style']
            )
            
            if not processing_result.success:
                raise Exception(f"Scene generation failed: {processing_result.error_message}")
            
            # Step 3: Generate images for scenes
            logger.info(f"🖼️ Generating images for {len(processing_result.scenes)} scenes...")
            scene_images = await ai_processor.generate_images_for_scenes(processing_result.scenes)
            
            # Step 4: Generate audio narration
            logger.info(f"🎵 Generating audio narration...")
            scene_audio = await ai_processor.generate_audio_for_scenes(
                processing_result.scenes,
                voice_type=project['voice_type']
            )
            
            # Step 5: Create final video
            logger.info(f"🎬 Creating final video...")
            video_result = await self.video_processor.create_video(
                scenes=processing_result.scenes,
                scene_images=scene_images,
                scene_audio=scene_audio,
                project_id=project_id
            )
            
            if not video_result.success:
                raise Exception(f"Video creation failed: {video_result.error_message}")
            
            # Calculate total cost
            total_cost = (processing_result.cost_usd + 
                         video_result.processing_cost_usd)
            
            # Update project with success
            await self._update_project_status(project_id, "completed", {
                "processing_completed_at": datetime.utcnow(),
                "processing_duration_seconds": int(processing_result.processing_time + video_result.processing_time),
                "video_url": video_result.video_url,
                "thumbnail_url": video_result.thumbnail_url,
                "video_duration_seconds": processing_result.total_duration,
                "quality_rating": video_result.quality_score,
                "processing_cost_usd": total_cost
            })
            
            # Store scene data in database
            await self._save_video_scenes(project_id, processing_result.scenes)
            
            logger.info(f"✅ Job completed for project {project_id} - Video: {video_result.video_url}")
            
        except Exception as e:
            error_msg = str(e)
            logger.error(f"❌ Job failed for project {project_id}: {error_msg}")
            logger.error(traceback.format_exc())
            
            # Update project with error
            await self._update_project_status(project_id, "failed", {
                "error_message": error_msg,
                "processing_completed_at": datetime.utcnow()
            })
        
        finally:
            # Remove from active jobs
            current_task = asyncio.current_task()
            if current_task in self.active_jobs:
                self.active_jobs.remove(current_task)
    
    async def _get_project(self, project_id: str) -> dict:
        """Get project details from database"""
        try:
            with self.SessionLocal() as db:
                project = db.query(Project).filter(Project.id == project_id).first()
                if project:
                    return {
                        "id": str(project.id),
                        "file_path": project.file_path,
                        "target_duration_minutes": project.target_duration_minutes,
                        "visual_style": project.visual_style,
                        "voice_type": project.voice_type
                    }
                return None
        except Exception as e:
            logger.error(f"Database query failed: {e}")
            return None
    
    async def _update_project_status(self, project_id: str, status: str, updates: dict):
        """Update project status in database"""
        try:
            with self.SessionLocal() as db:
                # Build update dict
                update_data = {"status": status}
                update_data.update(updates)
                
                # Update project
                stmt = update(Project).where(Project.id == project_id).values(**update_data)
                db.execute(stmt)
                db.commit()
                
                logger.info(f"📊 Updated project {project_id}: status={status}")
                
        except Exception as e:
            logger.error(f"Failed to update project status: {e}")
    
    async def _save_video_scenes(self, project_id: str, scenes: list):
        """Save video scene data to database"""
        try:
            from main import Base
            from sqlalchemy import Column, String, Integer, Text, DECIMAL, ForeignKey
            from sqlalchemy.dialects.postgresql import UUID
            import uuid
            
            # Define VideoScene model if it doesn't exist
            class VideoSceneModel(Base):
                __tablename__ = "video_scenes"
                
                id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
                project_id = Column(UUID(as_uuid=True), nullable=False)
                scene_number = Column(Integer, nullable=False)
                narration = Column(Text)
                visual_description = Column(Text)
                image_prompt = Column(Text)
                duration_seconds = Column(Integer)
                emotional_tone = Column(String(50))
                image_url = Column(Text)
                audio_url = Column(Text)
            
            with self.SessionLocal() as db:
                # Clear existing scenes for this project
                db.query(VideoSceneModel).filter(VideoSceneModel.project_id == project_id).delete()
                
                # Add new scenes
                for scene in scenes:
                    scene_model = VideoSceneModel(
                        project_id=project_id,
                        scene_number=scene.scene_number,
                        narration=scene.narration,
                        visual_description=scene.visual_description,
                        image_prompt=scene.image_prompt,
                        duration_seconds=scene.duration_seconds,
                        emotional_tone=scene.emotional_tone
                    )
                    db.add(scene_model)
                
                db.commit()
                logger.info(f"💾 Saved {len(scenes)} scenes for project {project_id}")
                
        except Exception as e:
            logger.error(f"Failed to save video scenes: {e}")

# Video processor class
class VideoResult:
    def __init__(self, success: bool, video_url: str = None, thumbnail_url: str = None, 
                 processing_time: float = 0.0, quality_score: float = 8.5, 
                 processing_cost_usd: float = 0.0, error_message: str = None):
        self.success = success
        self.video_url = video_url
        self.thumbnail_url = thumbnail_url
        self.processing_time = processing_time
        self.quality_score = quality_score
        self.processing_cost_usd = processing_cost_usd
        self.error_message = error_message

# Main function for running worker
async def main():
    """Main function to run the worker"""
    worker = BookVideoWorker()
    
    try:
        logger.info("🚀 Starting Book2Video Worker...")
        await worker.start()
    except KeyboardInterrupt:
        logger.info("⏹️ Received shutdown signal")
    except Exception as e:
        logger.error(f"❌ Worker crashed: {e}")
    finally:
        await worker.stop()

if __name__ == "__main__":
    # Handle Windows event loop policy
    if sys.platform.startswith('win'):
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    asyncio.run(main())