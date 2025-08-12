#!/bin/bash

# Book2Video Real Implementation - Quick Start Script
# This script sets up and runs the Book2Video system locally

set -e

echo "🚀 Book2Video Real Implementation - Quick Start"
echo "=============================================="

# Check if Docker is installed and running
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! docker info >/dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are available"

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p uploads
mkdir -p outputs  
mkdir -p logs
mkdir -p nginx/ssl
mkdir -p monitoring/grafana/dashboards
mkdir -p monitoring/grafana/datasources
mkdir -p monitoring/prometheus

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
# Book2Video Environment Configuration
ENVIRONMENT=development

# API Keys (Replace with real keys for full functionality)
OPENAI_API_KEY=demo_key
ELEVENLABS_API_KEY=demo_key

# Database
DATABASE_URL=postgresql://book2video_user:secure_local_password_123@postgres:5432/book2video_real

# Redis
REDIS_URL=redis://redis:6379/0

# Security
JWT_SECRET_KEY=local_development_secret_key_change_in_production

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# File Storage
MAX_FILE_SIZE_MB=50
UPLOAD_DIR=./uploads

# Processing
MAX_CONCURRENT_JOBS=5
EOF
    echo "✅ Created .env file with default values"
    echo "💡 Edit .env to add real API keys for full functionality"
else
    echo "✅ .env file already exists"
fi

# Create nginx configuration if it doesn't exist
if [ ! -f nginx/nginx.conf ]; then
    echo "📝 Creating nginx configuration..."
    mkdir -p nginx
    cat > nginx/nginx.conf << EOF
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:3000;
    }
    
    upstream backend {
        server backend:8000;
    }
    
    server {
        listen 80;
        server_name localhost;
        
        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        # Backend API
        location /api {
            proxy_pass http://backend;
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
        }
        
        # Health checks
        location /health {
            proxy_pass http://backend/health;
            proxy_set_header Host \$host;
        }
    }
}
EOF
    echo "✅ Created nginx configuration"
fi

# Create Prometheus configuration
if [ ! -f monitoring/prometheus/prometheus.yml ]; then
    mkdir -p monitoring/prometheus
    cat > monitoring/prometheus/prometheus.yml << EOF
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'book2video-backend'
    static_configs:
      - targets: ['backend:8000']
    metrics_path: '/metrics'
    scrape_interval: 5s

  - job_name: 'book2video-prometheus'
    static_configs:
      - targets: ['localhost:9090']
EOF
    echo "✅ Created Prometheus configuration"
fi

# Check for API keys
echo ""
echo "🔑 API Key Status:"
if grep -q "OPENAI_API_KEY=demo_key" .env; then
    echo "   ⚠️  OpenAI: Demo mode (limited functionality)"
    echo "      → Get real API key: https://platform.openai.com/api-keys"
else
    echo "   ✅ OpenAI: Real API key configured"
fi

if grep -q "ELEVENLABS_API_KEY=demo_key" .env; then
    echo "   ⚠️  ElevenLabs: Demo mode (text-to-speech disabled)"
    echo "      → Get real API key: https://elevenlabs.io/"
else
    echo "   ✅ ElevenLabs: Real API key configured"
fi

echo ""
echo "🐳 Starting Book2Video services..."

# Stop any running containers first
docker-compose down --remove-orphans 2>/dev/null || true

# Build and start services
echo "📦 Building and starting services (this may take a few minutes)..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."

# Wait for database
echo "   📊 Waiting for database..."
timeout 60 bash -c 'until docker-compose exec -T postgres pg_isready -U book2video_user; do sleep 2; done'

# Wait for backend
echo "   🔌 Waiting for backend API..."
timeout 60 bash -c 'until curl -sf http://localhost:8000/health; do sleep 2; done'

echo ""
echo "🎉 Book2Video is now running!"
echo ""
echo "🌐 Access Points:"
echo "   📱 Frontend:    http://localhost:3000"
echo "   🔌 Backend API: http://localhost:8000"
echo "   📊 API Docs:    http://localhost:8000/docs"
echo "   📈 Monitoring:  http://localhost:3001 (Grafana)"
echo "   🔍 Metrics:     http://localhost:9090 (Prometheus)"
echo ""
echo "👤 Demo Users (for testing):"
echo "   📧 demo@book2video.com  (password: demo123)"
echo "   📧 test@book2video.com  (password: test123)"
echo "   📧 admin@book2video.com (password: admin123)"
echo ""
echo "📋 Quick Commands:"
echo "   🔍 View logs:     docker-compose logs -f"
echo "   📊 Check status:  docker-compose ps"
echo "   🛑 Stop system:   docker-compose down"
echo "   🔄 Restart:       docker-compose restart"
echo ""

# Check service health
echo "🔍 Service Health Check:"
services=("postgres" "redis" "backend")
all_healthy=true

for service in "${services[@]}"; do
    if docker-compose ps $service | grep -q "Up"; then
        echo "   ✅ $service: Running"
    else
        echo "   ❌ $service: Not running"
        all_healthy=false
    fi
done

if [ "$all_healthy" = true ]; then
    echo ""
    echo "🚀 All services are running successfully!"
    echo "   You can now start using Book2Video at http://localhost:3000"
    echo ""
    echo "💡 Pro tip: Check the logs with 'docker-compose logs -f' if you encounter any issues"
else
    echo ""
    echo "⚠️  Some services are not running properly."
    echo "   Check the logs with: docker-compose logs"
fi

echo ""
echo "📖 Next Steps:"
echo "   1. Visit http://localhost:3000 to access the application"
echo "   2. Register a new account or use demo credentials"  
echo "   3. Upload a PDF file to create your first video"
echo "   4. Check the processing status in real-time"
echo ""
echo "🎯 For production deployment:"
echo "   1. Get real API keys (OpenAI, ElevenLabs)"
echo "   2. Register a domain name"
echo "   3. Set up SSL certificates"
echo "   4. Configure production database"
echo ""
echo "Happy video creating! 🎬✨"