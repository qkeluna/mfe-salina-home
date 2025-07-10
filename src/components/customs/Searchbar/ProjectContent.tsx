import { useProjectService } from '@/dataServices/bebot/project';
import { cn } from '@/lib/utils';
import '@/styles/scrollbar.css';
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
  onProjectSelect: (project: { id: string; title: string }) => void;
  onClose?: () => void;
}

const ProjectContent = ({ onProjectSelect, onClose }: ProjectContentProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement>(null);
  const { useGetInfiniteProjects } = useProjectService();

  const {
    data: projectsData,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteProjects(5);

  const handleProjectClick = (project: { id: string; title: string }) => {
    onProjectSelect(project);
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
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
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

  // Flatten all projects from all pages
  const projects = projectsData?.pages.flatMap((page) => page.data) || [];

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
      <div className="flex flex-col w-[224px] gap-1 rounded-sm">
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
        <div className="h-[1px] bg-button-tertiary-hover" />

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
