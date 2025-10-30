/* eslint-disable no-underscore-dangle */
import { ChatBubbleIcon, File } from '@/assets/icons';
import Note from '@/assets/icons/Note';
import CreateReleaseNoteModal from '@/components/customs/ReleaseNotes/CreateReleaseNoteModal';
import Heading from '@/components/customs/Typography/Heading';
import { Button } from '@/components/ui';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { SkeletonComponent } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/use-toast';
import releaseNotes from '@/dataServices/salina/releaseNotes';
import { errorLang } from '@/lib/lang/errorLang';
import { IEditReleaseNoteModalProps } from '@/lib/typings/ISalina';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useReleaseNotesStore } from '@/zustand/stores/releaseNotesStore';
import {
  Bug,
  Home as HomeIcon,
  Languages,
  Lock,
  PencilIcon,
  PlusIcon,
  Shield,
  Sparkles,
  TrashIcon,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';

const MFE_CONFIG = {
  auth: { label: 'Auth', icon: Lock },
  home: { label: 'Home', icon: HomeIcon },
  chats_projects: {
    label: 'Chats and Projects',
    icon: ChatBubbleIcon,
  },
  files: { label: 'Files', icon: File },
  notes: { label: 'Notes', icon: Note },
  transcription: { label: 'Transcription', icon: Languages },
};

const ReleaseNotes = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { user } = useAuthStore();
  const { isCreateReleaseNoteModalOpen, setIsCreateReleaseNoteModalOpen } =
    useReleaseNotesStore();
  const { getInfiniteReleaseNotes, deleteReleaseNote } = releaseNotes();

  const {
    mutate: deleteReleaseNoteMutation,
    isLoading: isDeleteReleaseNoteLoading,
  } = useMutation(deleteReleaseNote);

  const [editReleaseNoteProps, setEditReleaseNoteProps] =
    useState<IEditReleaseNoteModalProps | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const {
    data: releaseNotesData,
    isLoading: isReleaseNotesLoading,
    fetchNextPage: releaseNotesFetchNextPage,
    hasNextPage: releaseNotesHasNextPage,
    isFetchingNextPage,
  } = getInfiniteReleaseNotes({
    payload: { page: 1, per_page: 100 },
    enabled: true,
  });

  const releaseNotesList = useMemo(() => {
    if (releaseNotesData) {
      return releaseNotesData.pages.flatMap((queryPage) => queryPage.data);
    }
    return [];
  }, [releaseNotesData]);

  // group by date
  const groupedByDate = useMemo(() => {
    const grouped: Record<string, typeof releaseNotesList> = {};

    releaseNotesList.forEach((note) => {
      const date = note.created_at || 'Unknown Date';
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(note);
    });

    // Sort notes within each date by version (highest first)
    Object.keys(grouped).forEach((date) => {
      grouped[date].sort((a, b) => {
        const versionA = a.version.split('.').map(Number);
        const versionB = b.version.split('.').map(Number);

        for (
          let i = 0;
          i < Math.max(versionA.length, versionB.length);
          i += 1
        ) {
          const numA = versionA[i] || 0;
          const numB = versionB[i] || 0;

          if (numB !== numA) {
            return numB - numA;
          }
        }

        return 0;
      });
    });

    // sorted by date
    const sortedEntries = Object.entries(grouped).sort(([dateA], [dateB]) => {
      const parsedDateA = new Date(dateA);
      const parsedDateB = new Date(dateB);

      if (
        Number.isNaN(parsedDateA.getTime()) &&
        Number.isNaN(parsedDateB.getTime())
      ) {
        return dateA.localeCompare(dateB);
      }
      if (Number.isNaN(parsedDateA.getTime())) return 1;
      if (Number.isNaN(parsedDateB.getTime())) return -1;

      return parsedDateB.getTime() - parsedDateA.getTime();
    });

    return Object.fromEntries(sortedEntries);
  }, [releaseNotesList]);

  const handleDeleteReleaseNote = async (releaseNoteId: string) => {
    setDeleteId(releaseNoteId);

    deleteReleaseNoteMutation(
      {
        release_note_id: releaseNoteId,
      },
      {
        onSuccess: (response: any) => {
          if (response.success) {
            toast({
              variant: 'success',
              title: 'Success',
              description: 'Release note deleted successfully',
              duration: 3000,
            });
            queryClient.invalidateQueries(['infinite_release_notes']);
            setDeleteId(null);
          }
        },
        onError: (error: any) => {
          toast({
            variant: 'destructive',
            title: 'Failed to delete release note',
            description: error.response?.data?.message || errorLang.tryAgain,
            duration: 3000,
          });
          setDeleteId(null);
        },
      },
    );
  };

  const renderReleaseNote = (releaseNote: any) => {
    const mfeConfig = MFE_CONFIG[releaseNote.mfe_id as keyof typeof MFE_CONFIG];
    const mfeLabel = mfeConfig?.label || releaseNote.extra?.mfe_id || 'Unknown';

    return (
      <div
        className="flex flex-col gap-4 rounded-lg p-4 text-text-paragraph"
        key={releaseNote._id}
      >
        {/* Header Section */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <Heading className="text-xl font-bold" level={4}>
                Version History Fixes
              </Heading>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-main/10 px-2 py-1 text-xs font-medium text-accent-main ring-1 ring-inset ring-accent-main/10">
                {releaseNote.version}
              </span>
              <span className="inline-flex items-center rounded-full bg-hover-dropdown/50 px-2 py-1 text-xs font-medium text-text-paragraph ring-1 ring-inset ring-hover-dropdown">
                {mfeLabel}
              </span>
            </div>
          </div>

          {/* Admin Actions */}
          {user && user.user_account_type === 'admin' && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                className="px-2 transition-all duration-100 hover:scale-110 hover:bg-transparent hover:text-text-paragraph"
                disabled={
                  isDeleteReleaseNoteLoading && deleteId === releaseNote._id
                }
                icon={<PencilIcon className="size-4 text-text-paragraph" />}
                onClick={() =>
                  setEditReleaseNoteProps({
                    isOpen: true,
                    onClose: () => setEditReleaseNoteProps(null),
                    releaseNote,
                  })
                }
              />

              <Button
                variant="ghost"
                className="px-2 transition-all duration-100 hover:scale-110 hover:bg-transparent hover:text-text-paragraph"
                disabled={
                  isDeleteReleaseNoteLoading && deleteId === releaseNote._id
                }
                loading={
                  isDeleteReleaseNoteLoading && deleteId === releaseNote._id
                }
                icon={<TrashIcon className="size-4 text-text-paragraph" />}
                onClick={() => handleDeleteReleaseNote(releaseNote._id)}
              />
            </div>
          )}
        </div>

        {/* Categories Section */}
        <div className="flex flex-col gap-4">
          {releaseNote.categories.features.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2">
                <Sparkles className="size-5 text-blue-600" />
                <span className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                  New Features
                </span>
              </div>
              <ul className="ml-4 space-y-2">
                {releaseNote.categories.features.map((feature: string) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text-paragraph" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {releaseNote.categories.improvements.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2">
                <Wrench className="size-5 text-yellow-600" />
                <span className="text-sm font-semibold uppercase tracking-wide text-yellow-700">
                  Improvements
                </span>
              </div>
              <ul className="ml-4 space-y-2">
                {releaseNote.categories.improvements.map(
                  (improvement: string) => (
                    <li
                      key={improvement}
                      className="flex items-start gap-2 text-sm"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text-paragraph" />
                      <span>{improvement}</span>
                    </li>
                  ),
                )}
              </ul>
            </div>
          )}

          {releaseNote.categories.bug_fixes.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2">
                <Bug className="size-5 text-green-600" />
                <span className="text-sm font-semibold uppercase tracking-wide text-green-700">
                  Bug Fixes
                </span>
              </div>
              <ul className="ml-4 space-y-2">
                {releaseNote.categories.bug_fixes.map((bug_fix: string) => (
                  <li key={bug_fix} className="flex items-start gap-2 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text-paragraph" />
                    <span>{bug_fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {releaseNote.categories.security.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 rounded-lg px-3 py-2">
                <Shield className="size-5 text-red-600" />
                <span className="text-sm font-semibold uppercase tracking-wide text-red-700">
                  Security
                </span>
              </div>
              <ul className="ml-4 space-y-2">
                {releaseNote.categories.security.map((security: string) => (
                  <li key={security} className="flex items-start gap-2 text-sm">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-text-paragraph" />
                    <span>{security}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="scrollbar flex h-full w-full justify-center overflow-y-auto rounded-lg bg-background-main px-10 py-10 min-[850px]:py-20">
      <div className="flex h-full w-full max-w-none flex-col text-text-paragraph min-[850px]:max-w-[50%]">
        <div className="mb-8 w-full text-text-paragraph">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Heading className="font-bold" level={2}>
              Release Notes
            </Heading>

            {user && user.user_account_type === 'admin' && (
              <Button
                variant="default"
                icon={<PlusIcon height={14} width={14} color="white" />}
                onClick={() => setIsCreateReleaseNoteModalOpen(true)}
              >
                Add New Release
              </Button>
            )}
          </div>
        </div>

        {isReleaseNotesLoading && (
          <div className="flex w-full flex-col space-y-4">
            <SkeletonComponent
              width="100%"
              height={60}
              count={7}
              style={{ marginBottom: '1rem' }}
            />
          </div>
        )}

        {!isReleaseNotesLoading && releaseNotesList.length === 0 && (
          <div className="flex items-center justify-center py-10">
            <p className="text-text-paragraph">No release notes available.</p>
          </div>
        )}

        {!isReleaseNotesLoading && releaseNotesList.length > 0 && (
          <Accordion
            type="multiple"
            className="w-full space-y-4 text-text-paragraph"
          >
            {Object.entries(groupedByDate).map(([date, notes]) => {
              return (
                <AccordionItem
                  key={date}
                  value={date}
                  className="rounded-lg bg-home-card"
                >
                  <AccordionTrigger
                    className="px-6 py-4 hover:no-underline"
                    hasChevron
                  >
                    <div className="flex items-center gap-3">
                      <p className="text-lg font-semibold text-text-paragraph">
                        {date}
                      </p>
                      {/* <span className="text-sm text-placeholder-dark">
                        ({notes.length}{' '}
                        {notes.length === 1 ? 'release' : 'releases'})
                      </span> */}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <div className="flex flex-col gap-4">
                      {notes.map((note, index) => (
                        <div key={note._id}>
                          {renderReleaseNote(note)}
                          {index !== notes.length - 1 && (
                            <Separator className="my-4 bg-stroke-card" />
                          )}
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}

        {releaseNotesHasNextPage && (
          <div className="flex justify-center py-4">
            <Button
              variant="outline"
              onClick={() => releaseNotesFetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? 'Loading...' : 'Load More'}
            </Button>
          </div>
        )}

        {(isCreateReleaseNoteModalOpen || editReleaseNoteProps?.isOpen) &&
          user &&
          user.user_account_type === 'admin' && (
            <CreateReleaseNoteModal
              isOpen={
                isCreateReleaseNoteModalOpen ||
                editReleaseNoteProps?.isOpen ||
                false
              }
              onClose={() => {
                setIsCreateReleaseNoteModalOpen(false);
                setEditReleaseNoteProps(null);
              }}
              editReleaseNoteProps={editReleaseNoteProps || undefined}
            />
          )}
      </div>
    </div>
  );
};

export default ReleaseNotes;
