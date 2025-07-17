import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { useEffect, useRef, useState } from 'react';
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
  const containerRef = useRef<HTMLDivElement>(null);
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
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (
          entry.isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage &&
          fetchNextPage
        ) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(container);

    const cleanup = () => {
      observer.disconnect();
    };

    // eslint-disable-next-line consistent-return
    return cleanup;
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const projects = projectsData?.pages.flatMap((page) => page.data || []) || [];

  const projectOptions: ProjectOption[] = [
    // Map API projects to options
    ...projects.map((project: Project) => ({
      id: project.id,
      title: project.name,
      onClick: () =>
        handleProjectClick({ id: project.id, title: project.name }),
    })),
  ];

  return (
    <>
      <div className="flex flex-col w-[224px] gap-1 rounded-sm ">
        {/* Scrollable projects list section */}
        <div className="max-h-[140px] overflow-y-auto scrollbar">
          {isLoading ? (
            <div className="p-4 flex justify-center items-center">
              <AnimatedLoader height={20} width={20} />
            </div>
          ) : (
            <>
              {projectOptions.map((option) => (
                <div key={option.id}>
                  <button
                    type="button"
                    className={cn(
                      'w-full text-left px-3 py-2 text-sm rounded-md',
                      'hover:bg-hover-main transition-colors duration-200',
                      selectedProject === option.id && 'bg-hover-main',
                    )}
                    onClick={option.onClick}
                  >
                    {option.title}
                  </button>
                </div>
              ))}
              <div ref={containerRef} className="" />
              {isFetchingNextPage && (
                <div className="p-2 flex justify-center items-center">
                  <AnimatedLoader height={16} width={16} />
                </div>
              )}
            </>
          )}
        </div>

        {/* Divider */}
        <div className="h-[1px] bg-stroke-main" />

        {/* Start new project button - always visible */}
        <button
          type="button"
          className={cn(
            'w-full text-left px-3 py-2 text-sm rounded-md',
            'hover:bg-hover-main transition-colors duration-200',
          )}
          onClick={() => setIsCreateModalOpen(true)}
        >
          Start a new project
        </button>
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleCreateSuccess}
      />
    </>
  );
};

export default ProjectContent;
