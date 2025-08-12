import { create } from 'zustand';
import { projectsApi } from '@/lib/api';
import type { Project, ProjectCreateRequest, ProcessingResult, ProjectsStore } from '@/types';

export const useProjectsStore = create<ProjectsStore>((set, get) => ({
  projects: [],
  currentProject: null,
  loading: false,
  error: null,

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const projects = await projectsApi.getProjects();
      set({ projects, loading: false });
    } catch (error: any) {
      set({ error: error.detail || 'Failed to fetch projects', loading: false });
    }
  },

  fetchProject: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const project = await projectsApi.getProject(id);
      set({ currentProject: project, loading: false });
    } catch (error: any) {
      set({ error: error.detail || 'Failed to fetch project', loading: false });
    }
  },

  createProject: async (file: File, metadata: ProjectCreateRequest): Promise<string> => {
    set({ loading: true, error: null });
    try {
      const response = await projectsApi.uploadFile(file, metadata);
      await get().fetchProjects(); // Refresh projects list
      set({ loading: false });
      return response.project_id;
    } catch (error: any) {
      set({ error: error.detail || 'Failed to create project', loading: false });
      throw error;
    }
  },

  processProject: async (id: string): Promise<ProcessingResult> => {
    set({ loading: true, error: null });
    try {
      const result = await projectsApi.processProject(id);
      await get().fetchProjects(); // Refresh projects list
      set({ loading: false });
      return result;
    } catch (error: any) {
      set({ error: error.detail || 'Failed to process project', loading: false });
      throw error;
    }
  },

  deleteProject: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await projectsApi.deleteProject(id);
      const projects = get().projects.filter(p => p.id !== id);
      set({ projects, loading: false });
    } catch (error: any) {
      set({ error: error.detail || 'Failed to delete project', loading: false });
    }
  },
}));