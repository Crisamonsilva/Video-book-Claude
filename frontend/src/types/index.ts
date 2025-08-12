// User types
export interface User {
  id: string;
  email: string;
  full_name?: string;
  subscription_tier: 'free' | 'pro' | 'enterprise';
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name?: string;
}

// Project types
export interface Project {
  id: string;
  title: string;
  description?: string;
  status: 'uploaded' | 'processing' | 'ai_completed' | 'completed' | 'failed';
  original_filename?: string;
  file_size_bytes?: number;
  target_duration_minutes: number;
  visual_style: string;
  voice_type?: string;
  video_url?: string;
  thumbnail_url?: string;
  video_duration_seconds?: number;
  processing_time_seconds?: number;
  quality_rating?: number;
  processing_cost_usd?: number;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreateRequest {
  title: string;
  description?: string;
  target_duration_minutes: number;
  visual_style: string;
  voice_type?: string;
}

export interface UploadResponse {
  message: string;
  project_id: string;
  status: string;
  file_size: number;
  processing_started: boolean;
}

// AI Processing types
export interface BookAnalysis {
  title: string;
  word_count: number;
  estimated_reading_time_minutes: number;
  chapters_detected: number;
}

export interface VideoScene {
  scene_number: number;
  narration: string;
  visual_description: string;
  duration_seconds: number;
  emotional_tone: string;
  image_url?: string;
  audio_url?: string;
}

export interface ProcessingResult {
  message: string;
  project_id: string;
  status: string;
  processing_time_seconds: number;
  total_duration_seconds: number;
  scenes_generated: number;
  cost_usd: number;
  book_analysis: BookAnalysis;
  scenes: VideoScene[];
  next_steps: string[];
}

// System types
export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'down';
  timestamp: string;
  version: string;
  environment: string;
  services: {
    database: string;
    redis: string;
    openai: string;
  };
}

export interface SystemStats {
  total_users: number;
  total_projects: number;
  completed_projects: number;
  success_rate: number;
  system_status: string;
  version: string;
  uptime: string;
  demo_mode: boolean;
  processing_queue?: number;
  average_processing_time?: number;
  total_videos_generated?: number;
  ai_cost_savings?: string;
}

// UI types
export interface NotificationProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

// Upload types
export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface FileUploadProps {
  onUpload: (file: File, metadata: ProjectCreateRequest) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in bytes
  loading?: boolean;
}

// API Error types
export interface ApiError {
  detail: string;
  status?: number;
  code?: string;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'textarea' | 'select' | 'number' | 'file';
  placeholder?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  validation?: {
    pattern?: RegExp;
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
  };
}

// Store types
export interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export interface ProjectsStore {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
  fetchProjects: () => Promise<void>;
  fetchProject: (id: string) => Promise<void>;
  createProject: (file: File, metadata: ProjectCreateRequest) => Promise<string>;
  processProject: (id: string) => Promise<ProcessingResult>;
  deleteProject: (id: string) => Promise<void>;
}

export interface UIStore {
  notifications: NotificationProps[];
  modals: Record<string, boolean>;
  addNotification: (notification: Omit<NotificationProps, 'id'>) => void;
  removeNotification: (id: string) => void;
  openModal: (id: string) => void;
  closeModal: (id: string) => void;
  clearNotifications: () => void;
}