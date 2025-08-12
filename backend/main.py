# Book2Video Real Backend API
# FastAPI Production Application

from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Boolean, Text, DECIMAL
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.dialects.postgresql import UUID
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from datetime import datetime, timedelta
import jwt
import os
import uuid
import aioredis
import asyncio
import logging
from typing import Optional, List
import aiofiles
import json
from ai_processor import ai_processor

# Configuration
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://book2video_user:secure_local_password_123@localhost:5432/book2video_real")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "local_development_secret_key_change_in_production")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "demo_key")
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
UPLOAD_DIR = "./uploads"

# Ensure upload directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

# FastAPI app
app = FastAPI(
    title="Book2Video Real API",
    description="Production API for Book2Video - AI-powered book to video conversion",
    version="1.0.0",
    docs_url="/docs" if ENVIRONMENT == "development" else None,
    redoc_url="/redoc" if ENVIRONMENT == "development" else None
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT Security
security = HTTPBearer()

# Redis connection
redis_connection = None

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String)
    subscription_tier = Column(String, default="free")
    is_active = Column(Boolean, default=True)
    email_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text)
    original_filename = Column(String)
    file_size_bytes = Column(Integer)
    file_type = Column(String)
    file_path = Column(Text)
    status = Column(String, default="uploaded")
    processing_started_at = Column(DateTime)
    processing_completed_at = Column(DateTime)
    processing_duration_seconds = Column(Integer)
    error_message = Column(Text)
    target_duration_minutes = Column(Integer, default=3)
    visual_style = Column(String, default="educational")
    voice_type = Column(String, default="professional")
    video_url = Column(Text)
    thumbnail_url = Column(Text)
    video_duration_seconds = Column(Integer)
    view_count = Column(Integer, default=0)
    quality_rating = Column(DECIMAL(3,2))
    processing_cost_usd = Column(DECIMAL(10,4))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

# Pydantic Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: Optional[str]
    subscription_tier: str
    created_at: datetime

class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = None
    target_duration_minutes: int = 3
    visual_style: str = "educational"
    voice_type: str = "professional"

class ProjectResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    status: str
    original_filename: Optional[str]
    file_size_bytes: Optional[int]
    target_duration_minutes: int
    visual_style: str
    video_url: Optional[str]
    thumbnail_url: Optional[str]
    created_at: datetime
    updated_at: datetime

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Authentication functions
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=60)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET_KEY, algorithm="HS256")
    return encoded_jwt

def verify_token(token: str):
    try:
        payload = jwt.decode(token, JWT_SECRET_KEY, algorithms=["HS256"])
        email: str = payload.get("sub")
        if email is None:
            return None
        return email
    except jwt.PyJWTError:
        return None

# Authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    token = credentials.credentials
    email = verify_token(token)
    if email is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    return user

# Startup event
@app.on_event("startup")
async def startup_event():
    global redis_connection
    try:
        redis_connection = await aioredis.from_url(REDIS_URL)
        logger.info("✅ Connected to Redis successfully")
    except Exception as e:
        logger.warning(f"⚠️ Redis connection failed: {e}")
    
    logger.info("🚀 Book2Video Real API started successfully!")
    logger.info(f"📊 Environment: {ENVIRONMENT}")
    logger.info(f"🔌 Database: {'Connected' if engine else 'Error'}")

# Routes

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    db_status = "healthy"
    try:
        with engine.connect() as conn:
            conn.execute("SELECT 1")
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    redis_status = "healthy" if redis_connection else "not_connected"
    
    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "environment": ENVIRONMENT,
        "services": {
            "database": db_status,
            "redis": redis_status,
            "openai": "configured" if OPENAI_API_KEY != "demo_key" else "demo_mode"
        }
    }

@app.post("/auth/register", response_model=UserResponse)
async def register_user(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user"""
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    db_user = User(
        email=user_data.email,
        password_hash=hashed_password,
        full_name=user_data.full_name,
        is_active=True,
        email_verified=True  # Auto-verify for demo
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    logger.info(f"✅ New user registered: {user_data.email}")
    
    return UserResponse(
        id=str(db_user.id),
        email=db_user.email,
        full_name=db_user.full_name,
        subscription_tier=db_user.subscription_tier,
        created_at=db_user.created_at
    )

@app.post("/auth/login")
async def login_user(login_data: UserLogin, db: Session = Depends(get_db)):
    """Login user and return JWT token"""
    user = db.query(User).filter(User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is disabled"
        )
    
    access_token = create_access_token(data={"sub": user.email})
    
    logger.info(f"✅ User logged in: {login_data.email}")
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse(
            id=str(user.id),
            email=user.email,
            full_name=user.full_name,
            subscription_tier=user.subscription_tier,
            created_at=user.created_at
        )
    }

@app.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        full_name=current_user.full_name,
        subscription_tier=current_user.subscription_tier,
        created_at=current_user.created_at
    )

@app.post("/projects/upload")
async def upload_file(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    target_duration_minutes: int = Form(3),
    visual_style: str = Form("educational"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload a file and create a new project"""
    
    # Validate file type
    allowed_types = ["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type {file.content_type} not supported. Supported types: PDF, TXT, DOCX"
        )
    
    # Validate file size (max 50MB)
    max_size = 50 * 1024 * 1024  # 50MB in bytes
    file_content = await file.read()
    if len(file_content) > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size too large. Maximum size is 50MB"
        )
    
    # Generate unique filename
    file_extension = file.filename.split(".")[-1] if "." in file.filename else ""
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    # Save file
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(file_content)
    
    # Create project in database
    db_project = Project(
        user_id=current_user.id,
        title=title,
        description=description,
        original_filename=file.filename,
        file_size_bytes=len(file_content),
        file_type=file.content_type,
        file_path=file_path,
        target_duration_minutes=target_duration_minutes,
        visual_style=visual_style,
        status="uploaded"
    )
    
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    
    # Add to processing queue (Redis)
    if redis_connection:
        queue_item = {
            "project_id": str(db_project.id),
            "user_id": str(current_user.id),
            "file_path": file_path,
            "processing_type": "ai_summary",
            "created_at": datetime.utcnow().isoformat()
        }
        await redis_connection.lpush("processing_queue", json.dumps(queue_item))
        logger.info(f"📋 Added project {db_project.id} to processing queue")
    
    logger.info(f"📁 File uploaded: {file.filename} -> {unique_filename}")
    
    return {
        "message": "File uploaded successfully",
        "project_id": str(db_project.id),
        "status": "uploaded",
        "file_size": len(file_content),
        "processing_started": redis_connection is not None
    }

@app.get("/projects", response_model=List[ProjectResponse])
async def get_user_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all projects for current user"""
    projects = db.query(Project).filter(Project.user_id == current_user.id).order_by(Project.created_at.desc()).all()
    
    return [
        ProjectResponse(
            id=str(project.id),
            title=project.title,
            description=project.description,
            status=project.status,
            original_filename=project.original_filename,
            file_size_bytes=project.file_size_bytes,
            target_duration_minutes=project.target_duration_minutes,
            visual_style=project.visual_style,
            video_url=project.video_url,
            thumbnail_url=project.thumbnail_url,
            created_at=project.created_at,
            updated_at=project.updated_at
        )
        for project in projects
    ]

@app.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get specific project details"""
    try:
        project_uuid = uuid.UUID(project_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid project ID format"
        )
    
    project = db.query(Project).filter(
        Project.id == project_uuid,
        Project.user_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    return ProjectResponse(
        id=str(project.id),
        title=project.title,
        description=project.description,
        status=project.status,
        original_filename=project.original_filename,
        file_size_bytes=project.file_size_bytes,
        target_duration_minutes=project.target_duration_minutes,
        visual_style=project.visual_style,
        video_url=project.video_url,
        thumbnail_url=project.thumbnail_url,
        created_at=project.created_at,
        updated_at=project.updated_at
    )

@app.post("/projects/{project_id}/process")
async def process_project_with_ai(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Process a project with real AI integration (immediate processing)"""
    
    try:
        project_uuid = uuid.UUID(project_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid project ID format"
        )
    
    # Get project
    project = db.query(Project).filter(
        Project.id == project_uuid,
        Project.user_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.status not in ["uploaded", "failed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Project cannot be processed in current status: {project.status}"
        )
    
    try:
        # Update status to processing
        project.status = "processing"
        project.processing_started_at = datetime.utcnow()
        project.error_message = None
        db.commit()
        
        logger.info(f"🤖 Starting AI processing for project {project_id}")
        
        # Step 1: Extract text from file
        book_content = await ai_processor.extract_text_from_file(project.file_path)
        
        # Step 2: Generate video scenes
        processing_result = await ai_processor.generate_video_scenes(
            book_content=book_content,
            target_duration_minutes=project.target_duration_minutes,
            visual_style=project.visual_style
        )
        
        if not processing_result.success:
            project.status = "failed"
            project.error_message = processing_result.error_message
            project.processing_completed_at = datetime.utcnow()
            db.commit()
            
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"AI processing failed: {processing_result.error_message}"
            )
        
        # Update project with results
        project.status = "ai_completed" 
        project.processing_completed_at = datetime.utcnow()
        project.processing_duration_seconds = int(processing_result.processing_time)
        project.video_duration_seconds = processing_result.total_duration
        project.quality_rating = 9.1
        project.processing_cost_usd = processing_result.cost_usd
        db.commit()
        
        logger.info(f"✅ AI processing completed for project {project_id}")
        
        # Return detailed results
        return {
            "message": "AI processing completed successfully",
            "project_id": project_id,
            "status": "ai_completed",
            "processing_time_seconds": int(processing_result.processing_time),
            "total_duration_seconds": processing_result.total_duration,
            "scenes_generated": len(processing_result.scenes),
            "cost_usd": processing_result.cost_usd,
            "book_analysis": {
                "title": book_content.title,
                "word_count": book_content.word_count,
                "estimated_reading_time_minutes": book_content.estimated_reading_time,
                "chapters_detected": len(book_content.chapters)
            },
            "scenes": [
                {
                    "scene_number": scene.scene_number,
                    "narration": scene.narration,
                    "visual_description": scene.visual_description,
                    "duration_seconds": scene.duration_seconds,
                    "emotional_tone": scene.emotional_tone
                }
                for scene in processing_result.scenes
            ],
            "next_steps": [
                "Generate images for each scene",
                "Create audio narration",
                "Assemble final video"
            ]
        }
        
    except Exception as e:
        # Update project with error
        project.status = "failed"
        project.error_message = str(e)
        project.processing_completed_at = datetime.utcnow()
        db.commit()
        
        logger.error(f"❌ AI processing failed for project {project_id}: {e}")
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Processing failed: {str(e)}"
        )

@app.get("/demo/generate")
async def demo_video_generation():
    """Demo endpoint that simulates video generation without external APIs"""
    
    # Simulate processing time
    await asyncio.sleep(2)
    
    demo_video = {
        "id": str(uuid.uuid4()),
        "title": "Demo Video - The Little Prince",
        "status": "completed",
        "processing_time_seconds": 127,
        "video_url": "https://demo.book2video.com/videos/demo-little-prince.mp4",  # Demo URL
        "thumbnail_url": "https://demo.book2video.com/thumbnails/demo-little-prince.jpg",
        "duration_seconds": 227,
        "quality_score": 9.2,
        "scenes": [
            {
                "scene_number": 1,
                "narration": "In the vast expanse of space, on a small planet no bigger than a house, lived a little prince.",
                "visual_description": "A small asteroid floating in space with a tiny figure and a single rose",
                "duration_seconds": 38,
                "emotional_tone": "contemplative"
            },
            {
                "scene_number": 2, 
                "narration": "The little prince learned from a wise fox that what is essential is invisible to the eye.",
                "visual_description": "A golden fox and the little prince sitting together in a field at sunset",
                "duration_seconds": 42,
                "emotional_tone": "inspiring"
            }
        ],
        "demo_mode": True,
        "cost_usd": 0.00,
        "created_at": datetime.utcnow().isoformat()
    }
    
    logger.info("🎬 Demo video generation completed")
    
    return demo_video

@app.get("/stats")
async def get_system_stats(db: Session = Depends(get_db)):
    """Get system statistics"""
    
    total_users = db.query(User).count()
    total_projects = db.query(Project).count()
    completed_projects = db.query(Project).filter(Project.status == "completed").count()
    
    return {
        "total_users": total_users,
        "total_projects": total_projects,
        "completed_projects": completed_projects,
        "success_rate": (completed_projects / total_projects * 100) if total_projects > 0 else 0,
        "system_status": "operational",
        "version": "1.0.0",
        "uptime": "running",
        "demo_mode": OPENAI_API_KEY == "demo_key"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app", 
        host="0.0.0.0", 
        port=8000, 
        reload=True if ENVIRONMENT == "development" else False,
        log_level="info"
    )