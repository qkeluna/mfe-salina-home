import { cn } from '@/lib/utils';
import { useState } from 'react';
import CreateProjectModal from '../Project/CreateProjectModal';

interface ProjectOption {
  id: string;
  title: string;
  onClick: () => void;
  isDividerAbove?: boolean;
}

interface ProjectContentProps {
  onProjectSelect?: (project: { id: string; title: string }) => void;
  onClose?: () => void;
}

const ProjectContent = ({ onProjectSelect, onClose }: ProjectContentProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const handleProjectClick = (project: { id: string; title: string }) => {
    onProjectSelect?.(project);
    onClose?.();
  };

  const projectOptions: ProjectOption[] = [
    {
      id: 'Salina',
      title: 'Salina',
      onClick: () => handleProjectClick({ id: 'Salina', title: 'Salina' }),
    },
    {
      id: 'gen-ai',
      title: 'Gen AI Solutions Architecture',
      onClick: () =>
        handleProjectClick({
          id: 'gen-ai',
          title: 'Gen AI Solutions Architecture',
        }),
    },
    {
      id: 'scoup',
      title: 'SCOUP',
      onClick: () => handleProjectClick({ id: 'scoup', title: 'SCOUP' }),
    },
    {
      id: 'prompt-eng',
      title: 'Prompt Engineering',
      onClick: () =>
        handleProjectClick({ id: 'prompt-eng', title: 'Prompt Engineering' }),
    },
    {
      id: 'new-project',
      title: 'Start a new project',
      onClick: () => setIsCreateModalOpen(true),
      isDividerAbove: true,
    },
  ];

  return (
    <>
      <div className="flex flex-col w-[224px] gap-1 rounded-sm ">
        {projectOptions.map((option) => (
          <div key={option.id}>
            {option.isDividerAbove && (
              <div className="h-[1px] bg-button-tertiary-hover my-1" />
            )}
            <button
              type="button"
              onClick={option.onClick}
              className={cn(
                'w-full text-left px-3 py-2 text-sm rounded-md',
                'hover:bg-hover-main transition-colors duration-200',
              )}
            >
              {option.title}
            </button>
          </div>
        ))}
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
};

export default ProjectContent;
