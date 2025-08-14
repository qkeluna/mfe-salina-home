/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button } from '@/components/ui';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Input from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useProjectService } from '@/dataServices/bebot/project';
import { useState, type ChangeEvent } from 'react';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (projectId: string) => void;
  // onError?: (error: unknown) => void;
}

const CreateProjectModal = ({
  isOpen,
  onClose,
  onSuccess,
  // onError,
}: CreateProjectModalProps) => {
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { useCreateProject } = useProjectService();
  const createProjectMutation = useCreateProject();

  const handleCreateProject = async () => {
    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      const response = await createProjectMutation.mutateAsync({
        project_name: projectName,
        description: projectDescription,
      });

      onSuccess?.(response.data?.[0]?.id);
      onClose();
      setProjectName('');
      setProjectDescription('');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to create project. Please try again.';
      setErrorMessage(message);
      // onError?.(err);
      // console.error('Error creating project:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    setProjectName(e.target.value);
    setErrorMessage(null);
  };

  const handleDescriptionChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setProjectDescription(e.target.value);
    setErrorMessage(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="border-stroke-card w-[60rem] p-6 max-w-[40rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold text-text-paragraph">
            Create a project
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreateProject();
            e.stopPropagation();
          }}
          aria-label="Create project form"
        >
          {errorMessage && (
            <div
              className="mb-4 p-3 text-sm text-red-500 bg-red-50 rounded-md"
              role="alert"
            >
              {errorMessage}
            </div>
          )}
          <div className="space-y-1">
            <label
              htmlFor="project-name"
              className="text-sm text-text-paragraph block font-medium"
              id="project-name-label"
            >
              What are you working on?
            </label>
            <Input
              id="project-name"
              name="project-name"
              placeholder="Name of your project"
              value={projectName}
              onChange={handleNameChange}
              className="bg-input-and-foreground-main text-text-paragraph focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2"
              aria-required="true"
              aria-invalid={!!errorMessage}
              aria-describedby={errorMessage ? 'project-error' : undefined}
              aria-labelledby="project-name-label"
            />
          </div>
          <div className="mt-4 space-y-2">
            <label
              htmlFor="project-description"
              className="text-sm text-text-paragraph block font-medium"
              id="project-description-label"
            >
              What are you trying to achieve?
            </label>
            <Textarea
              id="project-description"
              name="project-description"
              placeholder="Describe your project, goals, subject, etc..."
              value={projectDescription}
              onChange={handleDescriptionChange}
              className="min-h-[100px] bg-input-and-foreground-main text-text-paragraph focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2 resize-none"
              aria-labelledby="project-description-label"
            />
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="bg-input-and-foreground-main border-stroke-main hover:bg-hover-main"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!projectName.trim() || isSubmitting}
              className="bg-[#E53535] text-white hover:bg-[#E53535]/90 disabled:bg-[#E53535]/50"
            >
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectModal;
