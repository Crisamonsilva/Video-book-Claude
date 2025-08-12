#!/usr/bin/env python3
"""
Book2Video AI Integration Testing Script
Tests the complete AI processing pipeline including:
- User authentication
- File upload
- AI text processing
- Scene generation
- Real-time status monitoring
"""

import asyncio
import aiohttp
import json
import time
import os
from pathlib import Path

# Test configuration
API_BASE_URL = "http://localhost:8000"
TEST_FILES_DIR = "./test_files"

class Book2VideoTester:
    """Comprehensive tester for Book2Video AI integration"""
    
    def __init__(self):
        self.session = None
        self.access_token = None
        self.user_id = None
        self.project_id = None
        
    async def __aenter__(self):
        """Async context manager entry"""
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit"""
        if self.session:
            await self.session.close()
    
    async def test_health_check(self):
        """Test system health"""
        print("🔍 Testing system health...")
        
        async with self.session.get(f"{API_BASE_URL}/health") as response:
            if response.status == 200:
                health_data = await response.json()
                print(f"✅ System health: {health_data['status']}")
                print(f"📊 Database: {health_data['services']['database']}")
                print(f"🔴 Redis: {health_data['services']['redis']}")
                print(f"🤖 OpenAI: {health_data['services']['openai']}")
                return True
            else:
                print(f"❌ Health check failed: {response.status}")
                return False
    
    async def test_user_registration(self):
        """Test user registration"""
        print("\n👤 Testing user registration...")
        
        test_email = f"aitest_{int(time.time())}@book2video.com"
        user_data = {
            "email": test_email,
            "password": "TestPassword123!",
            "full_name": "AI Integration Tester"
        }
        
        async with self.session.post(
            f"{API_BASE_URL}/auth/register",
            json=user_data
        ) as response:
            if response.status == 200:
                user_info = await response.json()
                self.user_id = user_info["id"]
                print(f"✅ User registered successfully: {test_email}")
                print(f"👤 User ID: {self.user_id}")
                return True
            else:
                error = await response.json()
                print(f"❌ Registration failed: {error}")
                return False
    
    async def test_user_login(self):
        """Test user login and JWT token"""
        print("\n🔐 Testing user login...")
        
        if not self.user_id:
            print("❌ No user registered, skipping login test")
            return False
        
        login_data = {
            "email": f"aitest_{int(time.time())}@book2video.com",
            "password": "TestPassword123!"
        }
        
        async with self.session.post(
            f"{API_BASE_URL}/auth/login",
            json=login_data
        ) as response:
            if response.status == 200:
                login_response = await response.json()
                self.access_token = login_response["access_token"]
                print(f"✅ Login successful")
                print(f"🎫 Access token: {self.access_token[:20]}...")
                
                # Set auth header for future requests
                self.session.headers.update({
                    "Authorization": f"Bearer {self.access_token}"
                })
                return True
            else:
                error = await response.json()
                print(f"❌ Login failed: {error}")
                return False
    
    async def test_file_upload(self):
        """Test file upload functionality"""
        print("\n📁 Testing file upload...")
        
        if not self.access_token:
            print("❌ Not authenticated, skipping upload test")
            return False
        
        # Create a test PDF content
        test_content = self._create_test_book_content()
        test_file_path = Path(TEST_FILES_DIR) / "test_book.txt"
        
        # Create test files directory
        os.makedirs(TEST_FILES_DIR, exist_ok=True)
        
        # Write test content
        with open(test_file_path, 'w', encoding='utf-8') as f:
            f.write(test_content)
        
        # Upload file
        form_data = aiohttp.FormData()
        form_data.add_field('file', 
                           open(test_file_path, 'rb'), 
                           filename='test_book.txt',
                           content_type='text/plain')
        form_data.add_field('title', 'AI Integration Test Book')
        form_data.add_field('description', 'Test book for AI processing integration')
        form_data.add_field('target_duration_minutes', '2')
        form_data.add_field('visual_style', 'educational')
        
        async with self.session.post(
            f"{API_BASE_URL}/projects/upload",
            data=form_data
        ) as response:
            if response.status == 200:
                upload_result = await response.json()
                self.project_id = upload_result["project_id"]
                print(f"✅ File uploaded successfully")
                print(f"📋 Project ID: {self.project_id}")
                print(f"📊 File size: {upload_result['file_size']} bytes")
                return True
            else:
                error = await response.json()
                print(f"❌ Upload failed: {error}")
                return False
    
    def _create_test_book_content(self) -> str:
        """Create test book content for processing"""
        return """
The Magic Garden Adventure

Chapter 1: The Discovery

Once upon a time, in a small village nestled between rolling hills and whispering forests, 
there lived a curious young girl named Luna. She had bright green eyes that sparkled with 
wonder and hair as golden as summer wheat.

One ordinary Tuesday morning, while exploring her grandmother's overgrown garden, Luna 
stumbled upon something extraordinary. Hidden beneath a tangle of roses and ivy was an 
ancient stone archway, covered in mysterious symbols that seemed to glow softly in the 
morning light.

Chapter 2: The First Steps

As Luna approached the archway, she felt a gentle warmth emanating from the stone. The 
symbols began to pulse with a soft, blue light, and she could hear what sounded like 
distant music - bells and harps playing a melody she had never heard before.

With courage beyond her years, Luna stepped through the archway and found herself in a 
garden unlike any she had ever imagined. The flowers here sang in harmony with the breeze, 
their petals shimmering with colors that had no names. Butterflies the size of dinner 
plates danced through the air, their wings trailing sparkles of stardust.

Chapter 3: The Lesson Learned

In this magical garden, Luna met a wise old owl named Oliver who taught her about the 
power of curiosity and courage. "The greatest adventures," Oliver told her, "begin when 
we step through the doorway of our fears and into the unknown."

Luna spent what felt like hours in the magical garden, learning about friendship, bravery, 
and the importance of protecting the natural world. When she finally stepped back through 
the archway, she found that only a few minutes had passed in the real world.

From that day forward, Luna carried the magic of the garden in her heart, sharing its 
lessons of wonder and environmental stewardship with everyone she met. And sometimes, on 
very special mornings, she would return to visit Oliver and the singing flowers, always 
ready for her next magical adventure.

The End.

This story teaches us about courage, curiosity, and our connection to nature. Sometimes 
the most amazing discoveries are right in our own backyard, waiting for us to be brave 
enough to explore them.
"""
    
    async def test_ai_processing(self):
        """Test the AI processing pipeline"""
        print("\n🤖 Testing AI processing...")
        
        if not self.project_id:
            print("❌ No project uploaded, skipping AI processing test")
            return False
        
        print(f"🚀 Starting AI processing for project {self.project_id}")
        
        # Start processing
        async with self.session.post(
            f"{API_BASE_URL}/projects/{self.project_id}/process"
        ) as response:
            if response.status == 200:
                result = await response.json()
                print(f"✅ AI processing completed successfully!")
                print(f"⏱️ Processing time: {result['processing_time_seconds']} seconds")
                print(f"🎬 Scenes generated: {result['scenes_generated']}")
                print(f"⏰ Total video duration: {result['total_duration_seconds']} seconds")
                print(f"💰 Cost: ${result['cost_usd']:.4f}")
                
                # Display book analysis
                book_analysis = result.get('book_analysis', {})
                print(f"\n📖 Book Analysis:")
                print(f"   📝 Title: {book_analysis.get('title', 'N/A')}")
                print(f"   📊 Word count: {book_analysis.get('word_count', 0)}")
                print(f"   📚 Chapters detected: {book_analysis.get('chapters_detected', 0)}")
                print(f"   ⏳ Reading time: {book_analysis.get('estimated_reading_time_minutes', 0)} minutes")
                
                # Display first few scenes
                scenes = result.get('scenes', [])
                print(f"\n🎬 Generated Scenes:")
                for scene in scenes[:2]:  # Show first 2 scenes
                    print(f"   Scene {scene['scene_number']}: {scene['emotional_tone']}")
                    print(f"   Narration: {scene['narration'][:80]}...")
                    print(f"   Visual: {scene['visual_description'][:80]}...")
                    print(f"   Duration: {scene['duration_seconds']}s")
                    print()
                
                if len(scenes) > 2:
                    print(f"   ... and {len(scenes) - 2} more scenes")
                
                return True
            else:
                error = await response.json()
                print(f"❌ AI processing failed: {error}")
                return False
    
    async def test_project_status(self):
        """Test project status retrieval"""
        print("\n📊 Testing project status...")
        
        if not self.project_id:
            print("❌ No project available, skipping status test")
            return False
        
        async with self.session.get(
            f"{API_BASE_URL}/projects/{self.project_id}"
        ) as response:
            if response.status == 200:
                project = await response.json()
                print(f"✅ Project status retrieved successfully")
                print(f"📋 Status: {project['status']}")
                print(f"📝 Title: {project['title']}")
                print(f"📄 Original filename: {project.get('original_filename', 'N/A')}")
                print(f"💾 File size: {project.get('file_size_bytes', 0)} bytes")
                print(f"🎯 Target duration: {project['target_duration_minutes']} minutes")
                print(f"🎨 Visual style: {project['visual_style']}")
                return True
            else:
                error = await response.json()
                print(f"❌ Status retrieval failed: {error}")
                return False
    
    async def test_user_projects_list(self):
        """Test listing user projects"""
        print("\n📋 Testing projects list...")
        
        async with self.session.get(f"{API_BASE_URL}/projects") as response:
            if response.status == 200:
                projects = await response.json()
                print(f"✅ Retrieved {len(projects)} project(s)")
                for project in projects:
                    print(f"   📋 {project['title']} - Status: {project['status']}")
                return True
            else:
                error = await response.json()
                print(f"❌ Projects list failed: {error}")
                return False
    
    async def test_system_stats(self):
        """Test system statistics"""
        print("\n📈 Testing system statistics...")
        
        async with self.session.get(f"{API_BASE_URL}/stats") as response:
            if response.status == 200:
                stats = await response.json()
                print(f"✅ System statistics retrieved")
                print(f"👥 Total users: {stats.get('total_users', 0)}")
                print(f"📋 Total projects: {stats.get('total_projects', 0)}")
                print(f"✅ Completed projects: {stats.get('completed_projects', 0)}")
                print(f"📊 Success rate: {stats.get('success_rate', 0):.1f}%")
                print(f"🤖 Demo mode: {stats.get('demo_mode', True)}")
                return True
            else:
                error = await response.json()
                print(f"❌ Statistics failed: {error}")
                return False
    
    async def run_full_test_suite(self):
        """Run the complete test suite"""
        print("🚀 Starting Book2Video AI Integration Test Suite")
        print("=" * 60)
        
        tests = [
            ("Health Check", self.test_health_check),
            ("User Registration", self.test_user_registration),
            ("User Login", self.test_user_login),
            ("File Upload", self.test_file_upload),
            ("AI Processing", self.test_ai_processing),
            ("Project Status", self.test_project_status),
            ("Projects List", self.test_user_projects_list),
            ("System Statistics", self.test_system_stats),
        ]
        
        passed = 0
        total = len(tests)
        
        for test_name, test_func in tests:
            try:
                result = await test_func()
                if result:
                    passed += 1
                else:
                    print(f"⚠️ Test '{test_name}' had issues but continued")
            except Exception as e:
                print(f"❌ Test '{test_name}' failed with exception: {e}")
        
        print("\n" + "=" * 60)
        print(f"🏁 Test Suite Complete: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All tests passed! AI integration is working correctly.")
        elif passed > total * 0.8:
            print("⚠️ Most tests passed. Minor issues detected.")
        else:
            print("❌ Multiple test failures. Check system configuration.")
        
        return passed == total

async def main():
    """Main test function"""
    print("🤖 Book2Video AI Integration Tester")
    print("Testing comprehensive AI processing pipeline")
    print()
    
    async with Book2VideoTester() as tester:
        success = await tester.run_full_test_suite()
        
        if success:
            print("\n✅ AI Integration Test Suite: PASSED")
            print("🚀 Book2Video AI processing is ready for production!")
        else:
            print("\n⚠️ AI Integration Test Suite: PARTIAL SUCCESS")
            print("🔧 Some components may need configuration")
        
        print("\n📖 Usage Instructions:")
        print("1. Start system: ./start.sh")
        print("2. Visit API docs: http://localhost:8000/docs")
        print("3. Upload a book and test AI processing")
        print("4. Monitor with Grafana: http://localhost:3001")

if __name__ == "__main__":
    asyncio.run(main())