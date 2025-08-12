-- Book2Video Real Database Schema
-- PostgreSQL Initialization Script

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    subscription_tier VARCHAR(50) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'business', 'enterprise')),
    subscription_expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    verification_token VARCHAR(255),
    reset_password_token VARCHAR(255),
    reset_password_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    original_filename VARCHAR(255),
    file_size_bytes INTEGER,
    file_type VARCHAR(50),
    file_path TEXT,
    
    -- Processing status
    status VARCHAR(50) DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'completed', 'failed', 'cancelled')),
    processing_started_at TIMESTAMP,
    processing_completed_at TIMESTAMP,
    processing_duration_seconds INTEGER,
    error_message TEXT,
    
    -- Video settings
    target_duration_minutes INTEGER DEFAULT 3,
    visual_style VARCHAR(50) DEFAULT 'educational',
    voice_type VARCHAR(50) DEFAULT 'professional',
    video_resolution VARCHAR(10) DEFAULT '720p',
    
    -- Output
    video_url TEXT,
    thumbnail_url TEXT,
    transcript_url TEXT,
    video_duration_seconds INTEGER,
    
    -- Analytics
    view_count INTEGER DEFAULT 0,
    share_count INTEGER DEFAULT 0,
    quality_rating DECIMAL(3,2),
    
    -- Costs
    processing_cost_usd DECIMAL(10,4),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Video scenes table
CREATE TABLE video_scenes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    scene_number INTEGER NOT NULL,
    narration_text TEXT NOT NULL,
    visual_description TEXT,
    image_url TEXT,
    duration_seconds INTEGER,
    start_time_seconds INTEGER,
    emotional_tone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User sessions table
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT true,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Processing queue table
CREATE TABLE processing_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    queue_type VARCHAR(50) NOT NULL CHECK (queue_type IN ('ai_processing', 'video_generation', 'image_generation')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    priority INTEGER DEFAULT 5,
    worker_id VARCHAR(100),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System metrics table
CREATE TABLE system_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_type VARCHAR(50),
    tags JSONB,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User activity log
CREATE TABLE user_activity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    activity_type VARCHAR(50) NOT NULL,
    activity_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_subscription_tier ON users(subscription_tier);
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX idx_video_scenes_project_id ON video_scenes(project_id);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_processing_queue_status ON processing_queue(status);
CREATE INDEX idx_processing_queue_created_at ON processing_queue(created_at);
CREATE INDEX idx_system_metrics_name_time ON system_metrics(metric_name, recorded_at DESC);
CREATE INDEX idx_user_activity_user_id ON user_activity(user_id);
CREATE INDEX idx_user_activity_created_at ON user_activity(created_at DESC);

-- Functions for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert demo data
INSERT INTO users (email, password_hash, full_name, subscription_tier, is_active, email_verified) VALUES 
('demo@book2video.com', crypt('demo123', gen_salt('bf')), 'Demo User', 'pro', true, true),
('test@book2video.com', crypt('test123', gen_salt('bf')), 'Test User', 'free', true, true),
('admin@book2video.com', crypt('admin123', gen_salt('bf')), 'Admin User', 'enterprise', true, true);

-- Insert demo project
INSERT INTO projects (
    user_id, 
    title, 
    description, 
    original_filename, 
    file_size_bytes, 
    file_type, 
    status, 
    target_duration_minutes,
    visual_style
) 
SELECT 
    u.id,
    'Demo Project - The Little Prince',
    'A demo video created from the classic book',
    'the_little_prince_demo.pdf',
    2400000,
    'pdf',
    'completed',
    3,
    'educational'
FROM users u 
WHERE u.email = 'demo@book2video.com';

-- Insert demo scenes for the project
WITH demo_project AS (
    SELECT p.id as project_id 
    FROM projects p 
    JOIN users u ON p.user_id = u.id 
    WHERE u.email = 'demo@book2video.com' 
    LIMIT 1
)
INSERT INTO video_scenes (project_id, scene_number, narration_text, visual_description, duration_seconds, start_time_seconds, emotional_tone)
SELECT 
    dp.project_id,
    1,
    'In the vast expanse of space, on a small planet no bigger than a house, lived a little prince who tended to his beloved rose.',
    'A small asteroid floating in space with a tiny figure and a single rose',
    35,
    0,
    'contemplative'
FROM demo_project dp
UNION ALL
SELECT 
    dp.project_id,
    2,
    'The little prince learned from a wise fox that what is essential is invisible to the eye, and that love makes all things unique.',
    'A golden fox and the little prince sitting together in a field at sunset',
    42,
    35,
    'inspiring'
FROM demo_project dp
UNION ALL
SELECT 
    dp.project_id,
    3,
    'Through his journey across planets, the little prince discovered that grown-ups often forget what truly matters in life.',
    'The little prince traveling between colorful planets with strange inhabitants',
    38,
    77,
    'curious'
FROM demo_project dp;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO book2video_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO book2video_user;

-- Create views for analytics
CREATE VIEW user_stats AS
SELECT 
    u.id,
    u.email,
    u.subscription_tier,
    COUNT(p.id) as total_projects,
    COUNT(CASE WHEN p.status = 'completed' THEN 1 END) as completed_projects,
    AVG(p.quality_rating) as avg_quality_rating,
    SUM(p.processing_cost_usd) as total_costs,
    u.created_at as user_since
FROM users u
LEFT JOIN projects p ON u.id = p.user_id
GROUP BY u.id, u.email, u.subscription_tier, u.created_at;

CREATE VIEW project_stats AS
SELECT 
    DATE(p.created_at) as date,
    COUNT(*) as total_projects,
    COUNT(CASE WHEN p.status = 'completed' THEN 1 END) as completed_projects,
    COUNT(CASE WHEN p.status = 'failed' THEN 1 END) as failed_projects,
    AVG(p.processing_duration_seconds) as avg_processing_time,
    SUM(p.processing_cost_usd) as total_processing_costs
FROM projects p
GROUP BY DATE(p.created_at)
ORDER BY date DESC;

-- Sample system metrics
INSERT INTO system_metrics (metric_name, metric_value, metric_type) VALUES
('system_uptime', 99.97, 'percentage'),
('api_response_time', 89, 'milliseconds'),
('video_processing_time', 227, 'seconds'),
('active_users', 743, 'count'),
('completed_videos', 316, 'count');

COMMIT;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Book2Video database initialized successfully!';
    RAISE NOTICE 'Demo users created:';
    RAISE NOTICE '  demo@book2video.com (password: demo123)';
    RAISE NOTICE '  test@book2video.com (password: test123)';
    RAISE NOTICE '  admin@book2video.com (password: admin123)';
END $$;