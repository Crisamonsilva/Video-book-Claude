import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { projectsApi } from '@/lib/api';
import type { Project, ProjectCreateRequest } from '@/types';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchProjects: () => Promise<void>;
  fetchProject: (id: string) => Promise<void>;
  createProject: (file: File, metadata: ProjectCreateRequest) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  processProject: (id: string) => Promise<void>;
  clearError: () => void;
  setCurrentProject: (project: Project | null) => void;
}

export const useProjectStore = create<ProjectState>()(
  devtools(
    (set, get) => ({
      projects: [],
      currentProject: null,
      loading: false,
      error: null,

      fetchProjects: async () => {
        try {
          set({ loading: true, error: null });
          
          // Mock projects for demo
          const mockProjects: Project[] = [
            {
              id: '1',
              title: 'Exemplo: O Pequeno Príncipe',
              description: 'Adaptação do clássico de Saint-Exupéry',
              status: 'completed',
              original_filename: 'pequeno_principe.pdf',
              file_size_bytes: 2456789,
              target_duration_minutes: 15,
              visual_style: 'artistic',
              voice_type: 'female',
              video_url: '/demo-video.mp4',
              thumbnail_url: '/demo-thumb.jpg',
              video_duration_seconds: 900,
              created_at: new Date(Date.now() - 86400000).toISOString(),
              updated_at: new Date(Date.now() - 86400000).toISOString(),
            }
          ];
          
          set({ projects: mockProjects, loading: false });
        } catch (error: any) {
          set({ 
            error: 'Failed to fetch projects',
            loading: false 
          });
        }
      },

      fetchProject: async (id: string) => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.get(`/projects/${id}`);
          set({ currentProject: response.data, loading: false });
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || 'Failed to fetch project',
            loading: false 
          });
        }
      },

      createProject: async (file: File, metadata: ProjectCreateRequest) => {
        try {
          set({ loading: true, error: null });
          
          const formData = new FormData();
          formData.append('file', file);
          formData.append('title', metadata.title);
          formData.append('description', metadata.description || '');
          formData.append('target_duration_minutes', metadata.target_duration_minutes.toString());
          formData.append('visual_style', metadata.visual_style);
          formData.append('voice_type', metadata.voice_type);

          // Mock project creation for demo
          const newProject: Project = {
            id: Date.now().toString(),
            title: metadata.title,
            description: metadata.description,
            status: 'processing',
            original_filename: file.name,
            file_size_bytes: file.size,
            target_duration_minutes: metadata.target_duration_minutes,
            visual_style: metadata.visual_style,
            voice_type: metadata.voice_type,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          
          // Simulate processing after 3 seconds
          setTimeout(() => {
            set(state => ({
              projects: state.projects.map(p => 
                p.id === newProject.id 
                  ? { ...p, status: 'completed', video_url: '/demo-video.mp4' }
                  : p
              )
            }));
          }, 3000);
          set(state => ({ 
            projects: [newProject, ...state.projects],
            loading: false 
          }));
          
          return newProject;
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || 'Failed to create project',
            loading: false 
          });
          throw error;
        }
      },

      updateProject: async (id: string, data: Partial<Project>) => {
        try {
          set({ loading: true, error: null });
          const response = await apiClient.put(`/projects/${id}`, data);
          const updatedProject = response.data;
          
          set(state => ({
            projects: state.projects.map(p => p.id === id ? updatedProject : p),
            currentProject: state.currentProject?.id === id ? updatedProject : state.currentProject,
            loading: false
          }));
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || 'Failed to update project',
            loading: false 
          });
        }
      },

      deleteProject: async (id: string) => {
        try {
          set({ loading: true, error: null });
          await apiClient.delete(`/projects/${id}`);
          
          set(state => ({
            projects: state.projects.filter(p => p.id !== id),
            currentProject: state.currentProject?.id === id ? null : state.currentProject,
            loading: false
          }));
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || 'Failed to delete project',
            loading: false 
          });
        }
      },

      processProject: async (id: string) => {
        try {
          set({ loading: true, error: null });
          await apiClient.post(`/projects/${id}/process`);
          
          // Update project status to processing
          set(state => ({
            projects: state.projects.map(p => 
              p.id === id ? { ...p, status: 'processing' } : p
            ),
            currentProject: state.currentProject?.id === id 
              ? { ...state.currentProject, status: 'processing' }
              : state.currentProject,
            loading: false
          }));
        } catch (error: any) {
          set({ 
            error: error.response?.data?.detail || 'Failed to process project',
            loading: false 
          });
        }
      },

      clearError: () => set({ error: null }),
      setCurrentProject: (project: Project | null) => set({ currentProject: project }),
    }),
    {
      name: 'project-store',
    }
  )
);