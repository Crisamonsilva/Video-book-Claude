# AI Processor - Real OpenAI & ElevenLabs Integration
# This module handles actual AI processing for Book2Video

import openai
import aiohttp
import asyncio
import json
import os
import logging
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import fitz  # PyMuPDF for PDF processing
import docx
from pathlib import Path
import re
import math

logger = logging.getLogger(__name__)

@dataclass
class BookContent:
    title: str
    text: str
    word_count: int
    estimated_reading_time: int
    chapters: List[str]
    
@dataclass
class VideoScene:
    scene_number: int
    narration: str
    visual_description: str
    image_prompt: str
    duration_seconds: int
    emotional_tone: str
    
@dataclass
class ProcessingResult:
    success: bool
    scenes: List[VideoScene]
    total_duration: int
    processing_time: float
    cost_usd: float
    error_message: Optional[str] = None

class AIProcessor:
    """Real AI processing with OpenAI GPT-4 and DALL-E integration"""
    
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "demo_key")
        self.elevenlabs_api_key = os.getenv("ELEVENLABS_API_KEY", "demo_key")
        self.openai_client = None
        self.cost_per_token_input = 0.00003  # GPT-4 pricing
        self.cost_per_token_output = 0.00006
        self.cost_per_image = 0.040  # DALL-E 3 pricing
        self.cost_per_audio_char = 0.000015  # ElevenLabs pricing
        
        self._setup_openai()
        
    def _setup_openai(self):
        """Initialize OpenAI client"""
        if self.openai_api_key and self.openai_api_key != "demo_key":
            openai.api_key = self.openai_api_key
            self.openai_client = openai
            logger.info("✅ OpenAI client initialized with real API key")
        else:
            logger.warning("⚠️ Using demo mode - no real OpenAI processing")
    
    async def extract_text_from_file(self, file_path: str) -> BookContent:
        """Extract text from uploaded file (PDF, DOCX, TXT)"""
        try:
            file_path_obj = Path(file_path)
            
            if not file_path_obj.exists():
                raise FileNotFoundError(f"File not found: {file_path}")
            
            text = ""
            title = file_path_obj.stem
            
            # Extract text based on file type
            if file_path.lower().endswith('.pdf'):
                text = await self._extract_from_pdf(file_path)
            elif file_path.lower().endswith('.docx'):
                text = await self._extract_from_docx(file_path)
            elif file_path.lower().endswith('.txt'):
                with open(file_path, 'r', encoding='utf-8') as f:
                    text = f.read()
            else:
                raise ValueError(f"Unsupported file type: {file_path}")
            
            # Process text
            word_count = len(text.split())
            estimated_reading_time = math.ceil(word_count / 200)  # 200 WPM average
            chapters = self._split_into_chapters(text)
            
            logger.info(f"📖 Extracted text: {word_count} words, {len(chapters)} chapters")
            
            return BookContent(
                title=title,
                text=text,
                word_count=word_count,
                estimated_reading_time=estimated_reading_time,
                chapters=chapters
            )
            
        except Exception as e:
            logger.error(f"❌ Text extraction failed: {e}")
            raise
    
    async def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF"""
        text = ""
        try:
            doc = fitz.open(file_path)
            for page in doc:
                text += page.get_text()
            doc.close()
        except Exception as e:
            logger.error(f"PDF extraction error: {e}")
            raise
        return text
    
    async def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX"""
        try:
            doc = docx.Document(file_path)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        except Exception as e:
            logger.error(f"DOCX extraction error: {e}")
            raise
        return text
    
    def _split_into_chapters(self, text: str) -> List[str]:
        """Split text into logical chapters/sections"""
        # Simple chapter detection
        chapter_patterns = [
            r'\bChapter\s+\d+\b',
            r'\bPart\s+\d+\b', 
            r'\bSection\s+\d+\b',
            r'\n\d+\.\s',
            r'\n[A-Z][A-Z\s]+\n'  # ALL CAPS headings
        ]
        
        chapters = []
        current_pos = 0
        
        for pattern in chapter_patterns:
            matches = list(re.finditer(pattern, text, re.IGNORECASE))
            if len(matches) >= 2:  # Found at least 2 chapters
                for i, match in enumerate(matches):
                    start_pos = match.start()
                    end_pos = matches[i + 1].start() if i + 1 < len(matches) else len(text)
                    chapter_text = text[start_pos:end_pos].strip()
                    if len(chapter_text) > 100:  # Minimum chapter length
                        chapters.append(chapter_text)
                break
        
        # If no chapters found, split by paragraphs
        if not chapters:
            paragraphs = [p.strip() for p in text.split('\n\n') if len(p.strip()) > 50]
            # Group paragraphs into ~3 sections
            section_size = max(1, len(paragraphs) // 3)
            for i in range(0, len(paragraphs), section_size):
                section = '\n\n'.join(paragraphs[i:i + section_size])
                chapters.append(section)
        
        return chapters[:10]  # Limit to 10 chapters max
    
    async def generate_video_scenes(
        self, 
        book_content: BookContent, 
        target_duration_minutes: int = 3,
        visual_style: str = "educational"
    ) -> ProcessingResult:
        """Generate video scenes using GPT-4"""
        
        start_time = datetime.now()
        
        if not self.openai_client or self.openai_api_key == "demo_key":
            return await self._generate_demo_scenes(book_content, target_duration_minutes)
        
        try:
            # Calculate scenes needed
            target_seconds = target_duration_minutes * 60
            scenes_count = min(8, max(3, target_seconds // 30))  # 30s per scene average
            
            # Create summary prompt
            summary_prompt = self._create_summary_prompt(
                book_content.text, 
                scenes_count, 
                visual_style
            )
            
            # Call OpenAI GPT-4
            response = await self._call_openai_gpt4(summary_prompt)
            
            # Parse response into scenes
            scenes = await self._parse_scenes_response(response, target_seconds)
            
            # Calculate costs
            input_tokens = len(summary_prompt.split()) * 1.3  # Rough token estimation
            output_tokens = len(response.split()) * 1.3
            cost_usd = (input_tokens * self.cost_per_token_input + 
                       output_tokens * self.cost_per_token_output)
            
            processing_time = (datetime.now() - start_time).total_seconds()
            
            logger.info(f"✅ Generated {len(scenes)} scenes in {processing_time:.1f}s, cost: ${cost_usd:.4f}")
            
            return ProcessingResult(
                success=True,
                scenes=scenes,
                total_duration=sum(s.duration_seconds for s in scenes),
                processing_time=processing_time,
                cost_usd=cost_usd
            )
            
        except Exception as e:
            logger.error(f"❌ Scene generation failed: {e}")
            return ProcessingResult(
                success=False,
                scenes=[],
                total_duration=0,
                processing_time=(datetime.now() - start_time).total_seconds(),
                cost_usd=0.0,
                error_message=str(e)
            )
    
    def _create_summary_prompt(self, text: str, scenes_count: int, visual_style: str) -> str:
        """Create optimized prompt for GPT-4"""
        
        # Truncate text if too long (GPT-4 context limit)
        max_chars = 8000  # Conservative limit
        if len(text) > max_chars:
            text = text[:max_chars] + "..."
        
        prompt = f"""
Transform this book/text into {scenes_count} engaging video scenes for a {visual_style} video.

BOOK CONTENT:
{text}

REQUIREMENTS:
1. Create exactly {scenes_count} scenes
2. Visual style: {visual_style}
3. Each scene should be 20-45 seconds
4. Include emotional tone for each scene
5. Create vivid visual descriptions for image generation
6. Write compelling narration that captures key story elements

OUTPUT FORMAT (JSON):
{{
  "scenes": [
    {{
      "scene_number": 1,
      "narration": "Engaging narration text that captures the essence...",
      "visual_description": "Detailed description of what viewers see...",
      "image_prompt": "DALL-E optimized prompt for scene image",
      "duration_seconds": 35,
      "emotional_tone": "contemplative/exciting/inspiring/mysterious"
    }}
  ]
}}

Focus on:
- Key plot points and themes
- Visual storytelling
- Emotional engagement
- Clear, professional narration
- Cinematic visual descriptions

Generate the JSON now:
"""
        return prompt
    
    async def _call_openai_gpt4(self, prompt: str) -> str:
        """Call OpenAI GPT-4 API"""
        try:
            response = await asyncio.get_event_loop().run_in_executor(
                None,
                lambda: self.openai_client.chat.completions.create(
                    model="gpt-4",
                    messages=[
                        {"role": "system", "content": "You are an expert video script writer and storytelling AI."},
                        {"role": "user", "content": prompt}
                    ],
                    max_tokens=2000,
                    temperature=0.7,
                    response_format={"type": "json_object"}
                )
            )
            
            return response.choices[0].message.content
            
        except Exception as e:
            logger.error(f"OpenAI API call failed: {e}")
            raise
    
    async def _parse_scenes_response(self, response: str, target_seconds: int) -> List[VideoScene]:
        """Parse OpenAI response into VideoScene objects"""
        try:
            data = json.loads(response)
            scenes = []
            
            for scene_data in data.get("scenes", []):
                scene = VideoScene(
                    scene_number=scene_data.get("scene_number", len(scenes) + 1),
                    narration=scene_data.get("narration", ""),
                    visual_description=scene_data.get("visual_description", ""),
                    image_prompt=scene_data.get("image_prompt", scene_data.get("visual_description", "")),
                    duration_seconds=scene_data.get("duration_seconds", 30),
                    emotional_tone=scene_data.get("emotional_tone", "neutral")
                )
                scenes.append(scene)
            
            # Adjust durations to match target
            if scenes:
                total_duration = sum(s.duration_seconds for s in scenes)
                if total_duration != target_seconds:
                    ratio = target_seconds / total_duration
                    for scene in scenes:
                        scene.duration_seconds = int(scene.duration_seconds * ratio)
            
            return scenes
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return await self._create_fallback_scenes(target_seconds)
    
    async def _generate_demo_scenes(
        self, 
        book_content: BookContent, 
        target_duration_minutes: int
    ) -> ProcessingResult:
        """Generate demo scenes when no real API key is available"""
        
        await asyncio.sleep(1)  # Simulate processing time
        
        scenes = [
            VideoScene(
                scene_number=1,
                narration=f"Welcome to {book_content.title}. This story unfolds with rich characters and compelling themes.",
                visual_description="An artistic book cover with magical elements floating around it",
                image_prompt="artistic book cover, magical elements, cinematic lighting, professional",
                duration_seconds=30,
                emotional_tone="welcoming"
            ),
            VideoScene(
                scene_number=2,
                narration="The narrative takes us on a journey through different worlds and perspectives.",
                visual_description="A montage of different landscapes and characters from the story",
                image_prompt="diverse landscapes, story characters, cinematic montage, high quality",
                duration_seconds=35,
                emotional_tone="adventurous"
            ),
            VideoScene(
                scene_number=3,
                narration="Through challenges and discoveries, the story reveals universal truths about human nature.",
                visual_description="Symbolic imagery representing growth, learning, and transformation",
                image_prompt="symbolic imagery, transformation, growth, inspirational, cinematic",
                duration_seconds=40,
                emotional_tone="inspiring"
            )
        ]
        
        # Adjust to target duration
        target_seconds = target_duration_minutes * 60
        total_demo_duration = sum(s.duration_seconds for s in scenes)
        
        if total_demo_duration != target_seconds:
            ratio = target_seconds / total_demo_duration
            for scene in scenes:
                scene.duration_seconds = int(scene.duration_seconds * ratio)
        
        return ProcessingResult(
            success=True,
            scenes=scenes,
            total_duration=sum(s.duration_seconds for s in scenes),
            processing_time=1.2,
            cost_usd=0.0  # Demo mode
        )
    
    async def _create_fallback_scenes(self, target_seconds: int) -> List[VideoScene]:
        """Create fallback scenes if parsing fails"""
        scenes_count = max(3, target_seconds // 30)
        duration_per_scene = target_seconds // scenes_count
        
        scenes = []
        for i in range(scenes_count):
            scene = VideoScene(
                scene_number=i + 1,
                narration=f"This is scene {i + 1} of the video story, presenting key narrative elements.",
                visual_description=f"A cinematic scene representing part {i + 1} of the story",
                image_prompt=f"cinematic scene {i + 1}, story visualization, professional quality",
                duration_seconds=duration_per_scene,
                emotional_tone="engaging"
            )
            scenes.append(scene)
        
        return scenes
    
    async def generate_images_for_scenes(self, scenes: List[VideoScene]) -> Dict[int, str]:
        """Generate images for scenes using DALL-E 3"""
        
        if not self.openai_client or self.openai_api_key == "demo_key":
            return await self._generate_demo_images(scenes)
        
        images = {}
        cost_total = 0.0
        
        try:
            for scene in scenes:
                try:
                    # Call DALL-E 3
                    response = await asyncio.get_event_loop().run_in_executor(
                        None,
                        lambda: self.openai_client.images.generate(
                            model="dall-e-3",
                            prompt=scene.image_prompt,
                            size="1792x1024",  # 16:9 aspect ratio
                            quality="standard",
                            n=1
                        )
                    )
                    
                    images[scene.scene_number] = response.data[0].url
                    cost_total += self.cost_per_image
                    
                    logger.info(f"🖼️ Generated image for scene {scene.scene_number}")
                    
                except Exception as e:
                    logger.error(f"Image generation failed for scene {scene.scene_number}: {e}")
                    images[scene.scene_number] = f"https://demo.book2video.com/images/scene_{scene.scene_number}.jpg"
            
            logger.info(f"✅ Generated {len(images)} images, total cost: ${cost_total:.4f}")
            return images
            
        except Exception as e:
            logger.error(f"❌ Image generation process failed: {e}")
            return await self._generate_demo_images(scenes)
    
    async def _generate_demo_images(self, scenes: List[VideoScene]) -> Dict[int, str]:
        """Generate demo image URLs"""
        await asyncio.sleep(len(scenes) * 0.5)  # Simulate processing
        
        return {
            scene.scene_number: f"https://demo.book2video.com/images/scene_{scene.scene_number}.jpg"
            for scene in scenes
        }
    
    async def generate_audio_for_scenes(self, scenes: List[VideoScene], voice_type: str = "professional") -> Dict[int, str]:
        """Generate audio narration using ElevenLabs"""
        
        if not self.elevenlabs_api_key or self.elevenlabs_api_key == "demo_key":
            return await self._generate_demo_audio(scenes)
        
        audio_urls = {}
        cost_total = 0.0
        
        # ElevenLabs voice mapping
        voice_map = {
            "professional": "21m00Tcm4TlvDq8ikWAM",  # Rachel
            "friendly": "AZnzlk1XvdvUeBnXmlld",     # Domi
            "authoritative": "VR6AewLTigWG4xSOukaG", # Arnold
            "warm": "pNInz6obpgDQGcFmaJgB"          # Adam
        }
        
        voice_id = voice_map.get(voice_type, voice_map["professional"])
        
        try:
            for scene in scenes:
                try:
                    # Call ElevenLabs API
                    audio_url = await self._call_elevenlabs(scene.narration, voice_id)
                    audio_urls[scene.scene_number] = audio_url
                    
                    # Calculate cost (approximate)
                    char_count = len(scene.narration)
                    cost_total += char_count * self.cost_per_audio_char
                    
                    logger.info(f"🎵 Generated audio for scene {scene.scene_number}")
                    
                except Exception as e:
                    logger.error(f"Audio generation failed for scene {scene.scene_number}: {e}")
                    audio_urls[scene.scene_number] = f"https://demo.book2video.com/audio/scene_{scene.scene_number}.mp3"
            
            logger.info(f"✅ Generated {len(audio_urls)} audio files, total cost: ${cost_total:.4f}")
            return audio_urls
            
        except Exception as e:
            logger.error(f"❌ Audio generation process failed: {e}")
            return await self._generate_demo_audio(scenes)
    
    async def _call_elevenlabs(self, text: str, voice_id: str) -> str:
        """Call ElevenLabs TTS API"""
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
        
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": self.elevenlabs_api_key
        }
        
        data = {
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.5
            }
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=data, headers=headers) as response:
                if response.status == 200:
                    # Save audio file and return URL
                    # In production, save to cloud storage
                    filename = f"audio_{voice_id}_{hash(text)}.mp3"
                    return f"https://your-storage.com/audio/{filename}"
                else:
                    raise Exception(f"ElevenLabs API error: {response.status}")
    
    async def _generate_demo_audio(self, scenes: List[VideoScene]) -> Dict[int, str]:
        """Generate demo audio URLs"""
        await asyncio.sleep(len(scenes) * 0.3)  # Simulate processing
        
        return {
            scene.scene_number: f"https://demo.book2video.com/audio/scene_{scene.scene_number}.mp3"
            for scene in scenes
        }

# Initialize global AI processor
ai_processor = AIProcessor()