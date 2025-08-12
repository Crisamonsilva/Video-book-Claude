@echo off
REM Book2Video Real Implementation - Quick Start Script (Windows)
REM This script sets up and runs the Book2Video system locally

echo 🚀 Book2Video Real Implementation - Quick Start
echo ==============================================

REM Check if Docker is installed and running
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker first.
    echo    Visit: https://docs.docker.com/get-docker/
    pause
    exit /b 1
)

REM Check if Docker Compose is available  
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose is not installed. Please install Docker Compose first.
    pause
    exit /b 1
)

echo ✅ Docker and Docker Compose are available

REM Create necessary directories
echo 📁 Creating necessary directories...
if not exist uploads mkdir uploads
if not exist outputs mkdir outputs
if not exist logs mkdir logs
if not exist nginx\ssl mkdir nginx\ssl
if not exist monitoring\grafana\dashboards mkdir monitoring\grafana\dashboards
if not exist monitoring\grafana\datasources mkdir monitoring\grafana\datasources
if not exist monitoring\prometheus mkdir monitoring\prometheus

REM Create environment file if it doesn't exist
if not exist .env (
    echo 📝 Creating .env file...
    (
    echo # Book2Video Environment Configuration
    echo ENVIRONMENT=development
    echo.
    echo # API Keys ^(Replace with real keys for full functionality^)
    echo OPENAI_API_KEY=demo_key
    echo ELEVENLABS_API_KEY=demo_key
    echo.
    echo # Database
    echo DATABASE_URL=postgresql://book2video_user:secure_local_password_123@postgres:5432/book2video_real
    echo.
    echo # Redis
    echo REDIS_URL=redis://redis:6379/0
    echo.
    echo # Security
    echo JWT_SECRET_KEY=local_development_secret_key_change_in_production
    echo.
    echo # CORS
    echo CORS_ORIGINS=http://localhost:3000,http://localhost:3001
    echo.
    echo # File Storage
    echo MAX_FILE_SIZE_MB=50
    echo UPLOAD_DIR=./uploads
    echo.
    echo # Processing
    echo MAX_CONCURRENT_JOBS=5
    ) > .env
    echo ✅ Created .env file with default values
    echo 💡 Edit .env to add real API keys for full functionality
) else (
    echo ✅ .env file already exists
)

REM Create nginx configuration if it doesn't exist
if not exist nginx\nginx.conf (
    echo 📝 Creating nginx configuration...
    if not exist nginx mkdir nginx
    (
    echo events {
    echo     worker_connections 1024;
    echo }
    echo.
    echo http {
    echo     upstream frontend {
    echo         server frontend:3000;
    echo     }
    echo.    
    echo     upstream backend {
    echo         server backend:8000;
    echo     }
    echo.    
    echo     server {
    echo         listen 80;
    echo         server_name localhost;
    echo.        
    echo         # Frontend
    echo         location / {
    echo             proxy_pass http://frontend;
    echo             proxy_set_header Host $host;
    echo             proxy_set_header X-Real-IP $remote_addr;
    echo         }
    echo.        
    echo         # Backend API
    echo         location /api {
    echo             proxy_pass http://backend;
    echo             proxy_set_header Host $host;
    echo             proxy_set_header X-Real-IP $remote_addr;
    echo         }
    echo.        
    echo         # Health checks
    echo         location /health {
    echo             proxy_pass http://backend/health;
    echo             proxy_set_header Host $host;
    echo         }
    echo     }
    echo }
    ) > nginx\nginx.conf
    echo ✅ Created nginx configuration
)

REM Create Prometheus configuration
if not exist monitoring\prometheus\prometheus.yml (
    if not exist monitoring\prometheus mkdir monitoring\prometheus
    (
    echo global:
    echo   scrape_interval: 15s
    echo.
    echo scrape_configs:
    echo   - job_name: 'book2video-backend'
    echo     static_configs:
    echo       - targets: ['backend:8000']
    echo     metrics_path: '/metrics'
    echo     scrape_interval: 5s
    ) > monitoring\prometheus\prometheus.yml
    echo ✅ Created Prometheus configuration
)

REM Check for API keys
echo.
echo 🔑 API Key Status:
findstr /C:"OPENAI_API_KEY=demo_key" .env >nul
if %errorlevel% equ 0 (
    echo    ⚠️  OpenAI: Demo mode ^(limited functionality^)
    echo       → Get real API key: https://platform.openai.com/api-keys
) else (
    echo    ✅ OpenAI: Real API key configured
)

findstr /C:"ELEVENLABS_API_KEY=demo_key" .env >nul
if %errorlevel% equ 0 (
    echo    ⚠️  ElevenLabs: Demo mode ^(text-to-speech disabled^)
    echo       → Get real API key: https://elevenlabs.io/
) else (
    echo    ✅ ElevenLabs: Real API key configured
)

echo.
echo 🐳 Starting Book2Video services...

REM Stop any running containers first
docker-compose down --remove-orphans 2>nul

REM Build and start services
echo 📦 Building and starting services (this may take a few minutes)...
docker-compose up --build -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...

REM Wait for database
echo    📊 Waiting for database...
timeout /t 60 /nobreak >nul

REM Wait for backend  
echo    🔌 Waiting for backend API...
timeout /t 30 /nobreak >nul

echo.
echo 🎉 Book2Video is now running!
echo.
echo 🌐 Access Points:
echo    📱 Frontend:    http://localhost:3000
echo    🔌 Backend API: http://localhost:8000
echo    📊 API Docs:    http://localhost:8000/docs
echo    📈 Monitoring:  http://localhost:3001 (Grafana)
echo    🔍 Metrics:     http://localhost:9090 (Prometheus)
echo.
echo 👤 Demo Users (for testing):
echo    📧 demo@book2video.com  (password: demo123)
echo    📧 test@book2video.com  (password: test123)
echo    📧 admin@book2video.com (password: admin123)
echo.
echo 📋 Quick Commands:
echo    🔍 View logs:     docker-compose logs -f
echo    📊 Check status:  docker-compose ps
echo    🛑 Stop system:   docker-compose down
echo    🔄 Restart:       docker-compose restart
echo.

REM Check service health
echo 🔍 Service Health Check:
echo    Checking services...
docker-compose ps

echo.
echo 🚀 Book2Video is ready!
echo    You can now start using Book2Video at http://localhost:3000
echo.
echo 💡 Pro tip: Check the logs with 'docker-compose logs -f' if you encounter any issues
echo.
echo 📖 Next Steps:
echo    1. Visit http://localhost:3000 to access the application
echo    2. Register a new account or use demo credentials
echo    3. Upload a PDF file to create your first video
echo    4. Check the processing status in real-time
echo.
echo 🎯 For production deployment:
echo    1. Get real API keys (OpenAI, ElevenLabs)
echo    2. Register a domain name
echo    3. Set up SSL certificates
echo    4. Configure production database
echo.
echo Happy video creating! 🎬✨

pause