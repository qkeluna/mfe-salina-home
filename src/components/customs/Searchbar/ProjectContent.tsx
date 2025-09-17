import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { useQueryClient } from 'react-query';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import CreateProjectModal from '../Project/CreateProjectModal';

interface ProjectOption {
  id: string;
  title: string;
  onClick: () => void;
  isDividerAbove?: boolean;
}

interface Project {
  id: string;
  name: string;
}

interface ProjectContentProps {
  onProjectSelect: (projectId: string, projectName: string) => void;
  selectedProject?: string;
  onClose?: () => void;
  projectsData?: {
    pages: Array<{
      success: boolean;
      server_response: string;
      message?: string;
      data?: Project[];
    }>;
  };
  isLoading?: boolean;
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
}

const ProjectContent = ({
  onProjectSelect,
  onClose,
  selectedProject,
  projectsData: propProjectsData,
  isLoading: propIsLoading,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
}: ProjectContentProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { ref: loadMoreRef, inView } = useInView({
    threshold: 0.5,
  });
  const { projectsData: storeProjectsData } = useProjectStore();

  // Use store data if props data is not provided
  const projectsData = propProjectsData || storeProjectsData;
  const isLoading = propIsLoading || !storeProjectsData;

  const handleProjectClick = (project: { id: string; title: string }) => {
    onProjectSelect(project.id, project.title);
    onClose?.();
  };

  const handleCreateSuccess = () => {
    // Refresh the projects list
    queryClient.invalidateQueries(['infiniteProjects']);
  };

  // Implement infinite scroll
  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && fetchNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const projects = projectsData?.pages.flatMap((page) => page.data || []) || [];

  const projectOptions: ProjectOption[] = [
    // Map projects to options
    ...projects.map((project: Project) => ({
      id: project.id,
      title: project.name,
      onClick: () =>
        handleProjectClick({ id: project.id, title: project.name }),
    })),
  ];

  return (
    <div className="flex flex-col gap-2">
      {/* Project List */}
      <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
        {projectOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={option.onClick}
            className={cn(
              'w-full px-3 py-2 text-left text-sm hover:bg-hover-home-dropdown rounded-md',
              selectedProject === option.id && 'bg-hover-main',
            )}
          >
            {option.title}
          </button>
        ))}

        {/* Loading indicator */}
        {(isLoading || isFetchingNextPage) && (
          <div className="flex justify-center py-2">
            <AnimatedLoader />
          </div>
        )}

        {/* Intersection observer target */}
        {hasNextPage && !isLoading && <div ref={loadMoreRef} className="h-4" />}
        <div className="border-t border-stroke-main my-0.5" />
        {/* Start new project button - always visible */}
        <button
          type="button"
          className={cn(
            'w-full text-left px-3 py-2 text-sm rounded-md',
            'hover:bg-hover-button-chat transition-colors duration-200',
          )}
          onClick={() => setIsCreateModalOpen(true)}
        >
          Start a new project
        </button>
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};

export default ProjectContent;
