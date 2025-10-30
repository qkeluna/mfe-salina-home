/* eslint-disable no-underscore-dangle */
import { ChatBubbleIcon, File } from '@/assets/icons';
import Note from '@/assets/icons/Note';
import { Badge } from '@/components/ui/badge';
import Button from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Input from '@/components/ui/input';
import Label from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import releaseNotes from '@/dataServices/salina/releaseNotes';
import { errorLang } from '@/lib/lang/errorLang';
import {
  IEditReleaseNoteModalProps,
  IReleaseNoteExtra,
} from '@/lib/typings/ISalina';
import {
  Bug,
  Home,
  Languages,
  Lock,
  Plus,
  Shield,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';

const MFE_OPTIONS = [
  { value: 'auth', label: 'Auth', icon: Lock },
  { value: 'home', label: 'Home', icon: Home },
  {
    value: 'chats_projects',
    label: 'Chats and Projects',
    icon: ChatBubbleIcon,
  },
  { value: 'files', label: 'Files', icon: File },
  { value: 'notes', label: 'Notes', icon: Note },
  { value: 'transcription', label: 'Transcription', icon: Languages },
];

const RELEASE_TYPES = ['major', 'minor', 'patch'];

const CATEGORY_CONFIG = {
  features: {
    label: 'Features',
    icon: Sparkles,
    // color: 'text-blue-500',
    placeholder: 'Add a new feature...',
  },
  improvements: {
    label: 'Improvements',
    icon: Wrench,
    // color: 'text-yellow-500',
    placeholder: 'Add an improvement...',
  },
  bug_fixes: {
    label: 'Bug Fixes',
    icon: Bug,
    // color: 'text-red-500',
    placeholder: 'Add a bug fix...',
  },
  security: {
    label: 'Security',
    icon: Shield,
    // color: 'text-green-500',
    placeholder: 'Add a security update...',
  },
};

interface CreateReleaseNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  editReleaseNoteProps?: IEditReleaseNoteModalProps;
}

const CreateReleaseNoteModal = ({
  isOpen,
  onClose,
  editReleaseNoteProps,
}: CreateReleaseNoteModalProps) => {
  const queryClient = useQueryClient();

  const { toast } = useToast();
  const { createReleaseNote, updateReleaseNote } = releaseNotes();

  const {
    mutateAsync: createReleaseNoteMutation,
    isLoading: isCreateReleaseNoteLoading,
  } = useMutation(createReleaseNote);

  const {
    mutateAsync: updateReleaseNoteMutation,
    isLoading: isUpdateReleaseNoteLoading,
  } = useMutation(updateReleaseNote);

  const [formData, setFormData] = useState({
    version: '',
    type: '',
    extra: {} as IReleaseNoteExtra,
  });

  const [categories, setCategories] = useState({
    features: [] as Array<{ id: string; value: string }>,
    improvements: [] as Array<{ id: string; value: string }>,
    bug_fixes: [] as Array<{ id: string; value: string }>,
    security: [] as Array<{ id: string; value: string }>,
  });

  const [currentInputs, setCurrentInputs] = useState({
    features: '',
    improvements: '',
    bug_fixes: '',
    security: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddItem = (category: keyof typeof categories) => {
    const value = currentInputs[category].trim();
    if (value) {
      setCategories((prev) => ({
        ...prev,
        [category]: [
          ...prev[category],
          { id: `${category}-${Date.now()}-${Math.random()}`, value },
        ],
      }));
      setCurrentInputs((prev) => ({
        ...prev,
        [category]: '',
      }));
    }
  };

  const handleRemoveItem = (category: keyof typeof categories, id: string) => {
    setCategories((prev) => ({
      ...prev,
      [category]: prev[category].filter((item) => item.id !== id),
    }));
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    category: keyof typeof categories,
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddItem(category);
    }
  };

  const resetForm = () => {
    setFormData({ version: '', type: '', extra: {} as IReleaseNoteExtra });
    setCategories({
      features: [],
      improvements: [],
      bug_fixes: [],
      security: [],
    });
    setCurrentInputs({
      features: '',
      improvements: '',
      bug_fixes: '',
      security: '',
    });
  };

  // initialize form data on edit mode
  useEffect(() => {
    if (editReleaseNoteProps?.isOpen && editReleaseNoteProps?.releaseNote) {
      const { releaseNote } = editReleaseNoteProps;

      setFormData({
        version: releaseNote.version || '',
        type: releaseNote.type || '',
        extra: releaseNote.extra || ({} as IReleaseNoteExtra),
      });

      setCategories({
        features:
          releaseNote.categories?.features?.map((value: string) => ({
            id: `features-${Date.now()}-${Math.random()}-${value}`,
            value,
          })) || [],
        improvements:
          releaseNote.categories?.improvements?.map((value: string) => ({
            id: `improvements-${Date.now()}-${Math.random()}-${value}`,
            value,
          })) || [],
        bug_fixes:
          releaseNote.categories?.bug_fixes?.map((value: string) => ({
            id: `bug_fixes-${Date.now()}-${Math.random()}-${value}`,
            value,
          })) || [],
        security:
          releaseNote.categories?.security?.map((value: string) => ({
            id: `security-${Date.now()}-${Math.random()}-${value}`,
            value,
          })) || [],
      });
    } else {
      resetForm();
    }
  }, [editReleaseNoteProps]);

  const handleCreateSubmit = async () => {
    try {
      const response: any = await createReleaseNoteMutation({
        ...formData,
        extra: {
          ...formData.extra,
        },
        categories: {
          features: categories.features.map((item) => item.value),
          improvements: categories.improvements.map((item) => item.value),
          bug_fixes: categories.bug_fixes.map((item) => item.value),
          security: categories.security.map((item) => item.value),
        },
      });

      if (response.success) {
        toast({
          variant: 'success',
          title: 'Success',
          description: 'Release note created successfully',
          duration: 3000,
        });

        queryClient.invalidateQueries(['infinite_release_notes']);
      }

      onClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to create release note',
        description: error.response?.data?.message || errorLang.tryAgain,
        duration: 3000,
      });
    } finally {
      setIsSubmitting(false);
      resetForm();
    }
  };

  const handleUpdateSubmit = async () => {
    try {
      const response: any = await updateReleaseNoteMutation({
        version: formData.version,
        type: formData.type,
        extra: {
          mfe_id: formData.extra.mfe_id,
        },
        categories: {
          features: categories.features.map((item) => item.value),
          improvements: categories.improvements.map((item) => item.value),
          bug_fixes: categories.bug_fixes.map((item) => item.value),
          security: categories.security.map((item) => item.value),
        },
        release_note_id: editReleaseNoteProps?.releaseNote?._id,
      });

      if (response.success) {
        toast({
          variant: 'success',
          title: 'Success',
          description: 'Release note updated successfully',
          duration: 3000,
        });

        queryClient.invalidateQueries(['infinite_release_notes']);
      }

      onClose();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to create release note',
        description: error.response?.data?.message || errorLang.tryAgain,
        duration: 3000,
      });
    } finally {
      setIsSubmitting(false);
      resetForm();
    }
  };

  const handleSubmit = async () => {
    if (!formData.version || !formData.type || !formData.extra?.mfe_id) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);

    if (editReleaseNoteProps?.isOpen) {
      await handleUpdateSubmit();
    } else {
      await handleCreateSubmit();
    }
  };

  const renderCategorySection = (category: keyof typeof categories) => {
    const config = CATEGORY_CONFIG[category];
    const Icon = config.icon;

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Icon className="size-4 text-text-paragraph" />
          <Label className="text-sm font-medium text-text-paragraph">
            {config.label}
          </Label>
        </div>
        <div className="flex w-full gap-2">
          <Textarea
            placeholder={config.placeholder}
            value={currentInputs[category]}
            onChange={(e) =>
              setCurrentInputs((prev) => ({
                ...prev,
                [category]: e.target.value,
              }))
            }
            onKeyDown={(e) => handleKeyDown(e, category)}
            className="scrollbar min-h-8 w-full resize-none bg-message-bar-main text-xs focus:shadow-inputFieldFocused"
            rows={1}
            parentDivClassName="w-full"
          />
          <Button
            variant="ghost"
            size="icon"
            className="size-[34px] shrink-0"
            onClick={() => handleAddItem(category)}
            disabled={!currentInputs[category].trim()}
            icon={<Plus className="size-4" />}
          />
        </div>

        {categories[category].length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories[category].map((item) => (
              <Badge
                key={item.id}
                variant="secondary"
                className="scrollbar flex items-center gap-1 bg-nav-main px-3 py-1 text-text-paragraph hover:bg-nav-main/80"
              >
                <span className="text-xs">{item.value}</span>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveItem(category, item.id)}
                  className="m-0 size-6 p-0 transition-all duration-300 hover:scale-110 hover:bg-transparent hover:text-text-paragraph"
                  childClass="justify-end gap-0"
                  icon={<X className="size-3" />}
                />
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  };

  const getButtonText = () => {
    if (editReleaseNoteProps?.isOpen) {
      if (isSubmitting) {
        return 'Updating...';
      }
      return 'Update Release Note';
    }

    if (isSubmitting) {
      return 'Creating...';
    }

    return 'Create Release Note';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="scrollbar max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            {editReleaseNoteProps?.isOpen ? 'Edit' : 'Create New'} Release Note
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4 text-text-paragraph">
          {/* Version */}
          <div className="space-y-2">
            <Label
              htmlFor="version"
              className="text-sm font-medium text-text-paragraph"
            >
              Version <span className="text-destructive">*</span>
            </Label>

            <Input
              id="version"
              className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
              placeholder="v1.2.3"
              value={formData.version}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, version: e.target.value }))
              }
            />
          </div>

          {/* Release Type */}
          <div className="space-y-2">
            <Label
              htmlFor="type"
              className="text-sm font-medium text-text-paragraph"
            >
              Release Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, type: value }))
              }
            >
              <SelectTrigger
                id="type"
                className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
              >
                <SelectValue placeholder="Select release type" />
              </SelectTrigger>
              <SelectContent>
                {RELEASE_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Microfrontend Type */}
          <div className="space-y-2">
            <Label
              htmlFor="mfe"
              className="text-sm font-medium text-text-paragraph"
            >
              Microfrontend <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.extra.mfe_id}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  extra: { ...prev.extra, mfe_id: value } as IReleaseNoteExtra,
                }))
              }
            >
              <SelectTrigger
                id="mfe"
                className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
              >
                <SelectValue placeholder="Select microfrontend" />
              </SelectTrigger>
              <SelectContent>
                {MFE_OPTIONS.map((mfe) => {
                  const Icon = mfe.icon;
                  return (
                    <SelectItem key={mfe.label} value={mfe.label}>
                      <div className="flex items-center gap-2">
                        <Icon className="size-4" />
                        <span>{mfe.label}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-text-paragraph">
              Release Categories
            </h3>

            {renderCategorySection('features')}
            {renderCategorySection('improvements')}
            {renderCategorySection('bug_fixes')}
            {renderCategorySection('security')}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={
              isSubmitting ||
              isCreateReleaseNoteLoading ||
              isUpdateReleaseNoteLoading
            }
            className="border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              isSubmitting ||
              isCreateReleaseNoteLoading ||
              isUpdateReleaseNoteLoading
            }
            loading={isCreateReleaseNoteLoading || isUpdateReleaseNoteLoading}
          >
            {getButtonText()}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateReleaseNoteModal;
