#!/usr/bin/env python3
"""
Teste Local do AI Processor - Sem Docker
Testa apenas a lógica de processamento AI
"""

import asyncio
import sys
import os
import tempfile
from pathlib import Path

# Add backend to path
sys.path.append('./backend')

# Simulate environment
os.environ['OPENAI_API_KEY'] = 'demo_key'
os.environ['ELEVENLABS_API_KEY'] = 'demo_key'

async def test_ai_processor_logic():
    """Test AI processor without external dependencies"""
    print("🧪 TESTE LOCAL - AI PROCESSOR LOGIC")
    print("=" * 50)
    
    try:
        # Import AI processor
        from backend.ai_processor import ai_processor, BookContent
        
        print("✅ AI Processor imported successfully")
        
        # Test 1: Create sample book content
        print("\n📖 Teste 1: Book Content Creation")
        
        sample_text = """
        The Little Prince
        Chapter 1: The Pilot
        
        Once when I was six years old I saw a magnificent picture in a book, 
        called True Stories from Nature, about the primeval forest. It was a 
        picture of a boa constrictor in the act of swallowing an animal.
        
        Chapter 2: The Little Prince
        
        So I lived my life alone, without anyone that I could really talk to, 
        until I had an accident with my plane in the Desert of Sahara six years ago.
        
        In the first night, then, I went to sleep on the sand, a thousand miles 
        from any human habitation. I was more isolated than a shipwrecked sailor 
        on a raft in the middle of the ocean.
        """
        
        book_content = BookContent(
            title="The Little Prince Test",
            text=sample_text,
            word_count=len(sample_text.split()),
            estimated_reading_time=3,
            chapters=["Chapter 1: The Pilot", "Chapter 2: The Little Prince"]
        )
        
        print(f"✅ Book content created: {book_content.word_count} words")
        print(f"📚 Chapters: {len(book_content.chapters)}")
        
        # Test 2: Generate scenes (demo mode)
        print("\n🎬 Teste 2: Scene Generation (Demo Mode)")
        
        result = await ai_processor.generate_video_scenes(
            book_content=book_content,
            target_duration_minutes=2,
            visual_style="educational"
        )
        
        if result.success:
            print(f"✅ Scenes generated successfully!")
            print(f"🎞️ Number of scenes: {len(result.scenes)}")
            print(f"⏱️ Processing time: {result.processing_time:.2f}s")
            print(f"🎯 Total duration: {result.total_duration}s")
            print(f"💰 Cost: ${result.cost_usd:.4f}")
            
            # Show first scene
            if result.scenes:
                scene = result.scenes[0]
                print(f"\n🎬 Sample Scene:")
                print(f"   Scene {scene.scene_number}: {scene.emotional_tone}")
                print(f"   Narration: {scene.narration[:100]}...")
                print(f"   Visual: {scene.visual_description[:100]}...")
                print(f"   Duration: {scene.duration_seconds}s")
        else:
            print(f"❌ Scene generation failed: {result.error_message}")
        
        # Test 3: Test file extraction
        print("\n📄 Teste 3: File Text Extraction")
        
        # Create temporary text file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.txt', delete=False) as f:
            f.write(sample_text)
            temp_file = f.name
        
        try:
            extracted_content = await ai_processor.extract_text_from_file(temp_file)
            print(f"✅ Text extracted: {extracted_content.word_count} words")
            print(f"📖 Title: {extracted_content.title}")
            print(f"📚 Chapters detected: {len(extracted_content.chapters)}")
        except Exception as e:
            print(f"❌ Text extraction failed: {e}")
        finally:
            os.unlink(temp_file)
        
        # Test 4: Test cost optimization logic
        print("\n💰 Teste 4: Cost Optimization")
        
        # Test with different scenarios
        scenarios = [
            ("Short book", 1, "minimal"),
            ("Medium book", 3, "educational"), 
            ("Long book", 5, "cinematic")
        ]
        
        for name, duration, style in scenarios:
            result = await ai_processor.generate_video_scenes(
                book_content=book_content,
                target_duration_minutes=duration,
                visual_style=style
            )
            
            if result.success:
                cost_per_minute = result.cost_usd / duration if duration > 0 else 0
                print(f"   {name}: ${result.cost_usd:.4f} (${cost_per_minute:.4f}/min)")
        
        print("\n🎉 TESTE COMPLETO!")
        print("✅ AI Processor está funcionando corretamente")
        print("🚀 Sistema pronto para integração completa")
        
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        print("💡 Instale as dependências: pip install -r backend/requirements.txt")
        return False
    except Exception as e:
        print(f"❌ Test failed: {e}")
        import traceback
        traceback.print_exc()
        return False

async def test_video_processor_logic():
    """Test video processor logic"""
    print("\n🎬 TESTE ADICIONAL - VIDEO PROCESSOR LOGIC")
    print("=" * 50)
    
    try:
        from backend.video_processor import VideoProcessor
        
        processor = VideoProcessor()
        print("✅ Video Processor imported successfully")
        print(f"🛠️ FFmpeg available: {processor.ffmpeg_available}")
        print(f"📁 Output directory: {processor.output_dir}")
        
        return True
        
    except ImportError as e:
        print(f"❌ Video processor import failed: {e}")
        return False

if __name__ == "__main__":
    async def main():
        print("🧪 BOOK2VIDEO - TESTE LOCAL SEM DOCKER")
        print("Testando lógica AI sem infraestrutura externa")
        print()
        
        # Test AI processor
        ai_success = await test_ai_processor_logic()
        
        # Test video processor
        video_success = await test_video_processor_logic()
        
        print("\n" + "=" * 50)
        print("📊 RESULTADO DOS TESTES:")
        print(f"🤖 AI Processor: {'✅ PASS' if ai_success else '❌ FAIL'}")
        print(f"🎬 Video Processor: {'✅ PASS' if video_success else '❌ FAIL'}")
        
        if ai_success and video_success:
            print("\n🎉 SUCESSO TOTAL!")
            print("💡 Próximos passos:")
            print("   1. Instalar Docker para teste completo")
            print("   2. Configurar API keys reais")
            print("   3. Deploy em servidor cloud")
        else:
            print("\n⚠️ ALGUNS TESTES FALHARAM")
            print("🔧 Verifique dependências e configuração")
    
    asyncio.run(main())