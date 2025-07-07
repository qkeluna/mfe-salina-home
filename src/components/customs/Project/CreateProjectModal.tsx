import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Input from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState, type ChangeEvent } from 'react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreateProjectModal = ({ isOpen, onClose }: CreateProjectModalProps) => {
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');

  const handleCreateProject = () => {
    // Handle project creation logic here
    console.log('Creating project:', { projectName, projectDescription });
    onClose();
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setProjectName(e.target.value);
  };

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setProjectDescription(e.target.value);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="border-stroke-card w-[60rem] p-6 max-w-[40rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-text-paragraph">
            Create a project
          </DialogTitle>
        </DialogHeader>

        <div role="form" aria-label="Create project form">
          <div className="space-y-1">
            <label
              htmlFor="project-name-input"
              className="text-sm text-text-paragraph block font-medium"
            >
              What are you working on?
            </label>
            <Input
              id="project-name-input"
              name="project-name"
              placeholder="Name of your project"
              value={projectName}
              onChange={handleNameChange}
              className="bg-input-and-foreground-main focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2"
              aria-required="true"
            />
          </div>
          <div className="mt-4 space-y-2">
            <label
              htmlFor="project-description-input"
              className="text-sm text-text-paragraph block font-medium"
            >
              What are you trying to achieve?
            </label>
            <Textarea
              id="project-description-input"
              name="project-description"
              placeholder="Describe your project, goals, subject, etc..."
              value={projectDescription}
              onChange={handleDescriptionChange}
              className="min-h-[100px] bg-input-and-foreground-main focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2 resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="bg-input-and-foreground-main border-stroke-main hover:bg-hover-main"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleCreateProject}
            disabled={!projectName.trim()}
            className="bg-[#E53535] text-white hover:bg-[#E53535]/90 disabled:bg-[#E53535]/50"
          >
            Create Project
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectModal;
