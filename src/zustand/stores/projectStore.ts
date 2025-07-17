import { create } from 'zustand';

interface Project {
  id: string;
  name: string;
}

interface ProjectResponse {
  success: boolean;
  server_response: string;
  message?: string;
  data?: Project[];
}

interface ProjectState {
  selectedProject: { id: string; name: string } | null;
  projectsData: {
    pages: ProjectResponse[];
  } | null;
  setSelectedProject: (project: { id: string; name: string } | null) => void;
  setProjectsData: (data: { pages: ProjectResponse[] } | null) => void;
  fetchNextPage: () => Promise<void>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

export const useProjectStore = create<ProjectState>((set) => ({
  selectedProject: null,
  projectsData: null,
  setSelectedProject: (project) => set({ selectedProject: project }),
  setProjectsData: (data) => set({ projectsData: data }),
  fetchNextPage: async () => {}, // This will be set by the component using the store
  hasNextPage: false,
  isFetchingNextPage: false,
}));
