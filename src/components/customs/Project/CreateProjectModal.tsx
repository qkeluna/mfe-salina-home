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
import { cn } from '@/lib/utils';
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

  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isTextareaFocused, setIsTextareaFocused] = useState(false);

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
      <DialogContent className="w-[60rem] max-w-[35rem] border-stroke-card p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-text-paragraph">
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
              className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-500"
              role="alert"
            >
              {errorMessage}
            </div>
          )}
          <div className="space-y-1">
            <label
              htmlFor="project-name"
              className="block text-xs font-medium text-text-paragraph"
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
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
              className={cn(
                'border-none bg-home-field text-sm text-text-paragraph focus-visible:ring-0',
                isInputFocused && 'shadow-inputFocused',
                'hover:shadow-inputFocused',
              )}
              aria-required="true"
              aria-invalid={!!errorMessage}
              aria-describedby={errorMessage ? 'project-error' : undefined}
              aria-labelledby="project-name-label"
            />
          </div>
          <div className="mt-4 space-y-2">
            <label
              htmlFor="project-description"
              className="block text-xs font-medium text-text-paragraph"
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
              onFocus={() => setIsTextareaFocused(true)}
              onBlur={() => setIsTextareaFocused(false)}
              className={cn(
                'min-h-[100px] resize-none border-none bg-home-field text-sm text-text-paragraph focus-visible:ring-0',
                isTextareaFocused && 'shadow-inputFocused',
                'hover:shadow-inputFocused',
              )}
              aria-labelledby="project-description-label"
            />
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-none bg-nav-main hover:bg-hover-dropdown"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!projectName.trim() || isSubmitting}
              className="text-white hover:text-white"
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
