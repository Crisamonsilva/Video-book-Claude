import { renderHook, act } from '@testing-library/react';
import { useProjectStore } from '@/stores/project';
import { Project } from '@/types';

// Mock the API module
jest.mock('@/lib/api', () => ({
  projectsApi: {
    getProjects: jest.fn(),
    getProject: jest.fn(),
    uploadFile: jest.fn(),
    processProject: jest.fn(),
    deleteProject: jest.fn(),
  },
}));

const mockProject: Project = {
  id: '1',
  title: 'Test Project',
  description: 'Test Description',
  file_path: '/path/to/file.pdf',
  file_size: 1024000,
  file_type: 'application/pdf',
  status: 'uploaded',
  processing_progress: 0,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
  user_id: 'user1',
  target_duration_minutes: 10,
  visual_style: 'realistic',
  voice_type: 'female',
};

describe('Project Store', () => {
  beforeEach(() => {
    useProjectStore.setState({
      projects: [],
      currentProject: null,
      loading: false,
      error: null,
    });
  });

  it('initializes with empty state', () => {
    const { result } = renderHook(() => useProjectStore());
    
    expect(result.current.projects).toEqual([]);
    expect(result.current.currentProject).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets loading state during async operations', async () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Mock successful API call
    const { projectsApi } = require('@/lib/api');
    projectsApi.getProjects.mockResolvedValue([mockProject]);

    act(() => {
      result.current.fetchProjects();
    });

    expect(result.current.loading).toBe(true);

    // Wait for async operation to complete
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.projects).toEqual([mockProject]);
  });

  it('handles errors properly', async () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Mock API error
    const { projectsApi } = require('@/lib/api');
    const errorMessage = 'Failed to fetch projects';
    projectsApi.getProjects.mockRejectedValue(new Error(errorMessage));

    await act(async () => {
      await result.current.fetchProjects();
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(errorMessage);
    expect(result.current.projects).toEqual([]);
  });

  it('adds project to store after creation', async () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Mock successful upload
    const { projectsApi } = require('@/lib/api');
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const metadata = {
      title: 'Test Project',
      description: 'Test Description',
      target_duration_minutes: 10,
      visual_style: 'realistic' as const,
      voice_type: 'female' as const,
    };
    
    projectsApi.uploadFile.mockResolvedValue({
      project: mockProject,
      message: 'File uploaded successfully',
    });

    await act(async () => {
      await result.current.createProject(file, metadata);
    });

    expect(result.current.projects).toContain(mockProject);
    expect(result.current.currentProject).toEqual(mockProject);
  });

  it('removes project from store after deletion', async () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Set initial state with project
    act(() => {
      useProjectStore.setState({
        projects: [mockProject],
        currentProject: mockProject,
      });
    });

    // Mock successful deletion
    const { projectsApi } = require('@/lib/api');
    projectsApi.deleteProject.mockResolvedValue(undefined);

    await act(async () => {
      await result.current.deleteProject('1');
    });

    expect(result.current.projects).not.toContain(mockProject);
    expect(result.current.currentProject).toBeNull();
  });

  it('updates project status', () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Set initial state with project
    act(() => {
      useProjectStore.setState({
        projects: [mockProject],
        currentProject: mockProject,
      });
    });

    act(() => {
      result.current.updateProjectStatus('1', 'processing', 50);
    });

    const updatedProject = result.current.projects.find(p => p.id === '1');
    expect(updatedProject?.status).toBe('processing');
    expect(updatedProject?.processing_progress).toBe(50);
  });

  it('clears error state', () => {
    const { result } = renderHook(() => useProjectStore());
    
    // Set error state
    act(() => {
      useProjectStore.setState({ error: 'Test error' });
    });

    expect(result.current.error).toBe('Test error');

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
  });
});