import { File, Navigation, Playlist, Plus, SalinaBot } from '@/assets/icons';
import FolderLibrary from '@/assets/icons/FolderLibrary';
import Button from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toast } from '@/components/ui/use-toast';
import { terminateAllActiveTranscoder } from '@/core/services/TranscoderRegistry';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useProjectService } from '@/dataServices/bebot/project';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { MAXIMUM_FILES_UPLOADS } from '@/lib/constants';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import AudioWaveform from '../AudioWaveform/AudioWaveform';
import MicButton from '../Mic/MicButton';
import ModelSelection from '../Searchbar/ModelSelection';
import ProjectContent from '../Searchbar/ProjectContent';
import SearchContent from '../Searchbar/SearchContent';
import UploadFileCards from '../Searchbar/UploadFileCards';
import ResumableUploadCardModal from '../Transcoder/ResumableUploadCardModal';
import UploadTranscoderCard from '../Transcoder/UploadTranscoderCard';
import UploadVideo from '../UploadVideo/UploadVideo';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

// interface Project {
//   id: string;
//   title: string;
//   name: string;
// }

const MessageBar = () => {
  // Stores
  const { selectedSearchSource, setModalConfig, selectedModelObject } =
    useMainStore([
      'selectedSearchSource',
      'setModalConfig',
      'selectedModelObject',
    ]);
  const {
    fileList,
    setFileList,
    setUploadFileOpenInMessageBar,
    uploadFileOpenInMessageBar,
  } = useFileStore();
  const { reset } = useAppEvents(['reset']);
  const { logsParameter: geoInfo } = useLogStore();

  // States
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isProjectPopoverOpen, setIsProjectPopoverOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [localSelectedProject, setLocalSelectedProject] = useState<string>('');
  const [isMicActive, setIsMicActive] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );

  // Project data fetching
  const { useGetInfiniteProjects } = useProjectService();
  const {
    data: projectsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteProjects(10);
  const { setProjectsData } = useProjectStore();

  // Project handlers
  const handleProjectSelect = (projectId: string) => {
    setLocalSelectedProject(projectId);
    // Find the project title from the data
    const allProjects =
      projectsData?.pages.flatMap((page) => page.data || []) || [];
    const project = allProjects.find((p) => p.id === projectId);
    if (project) {
      setSelectedProject({ id: projectId, title: project.name });
    }
    setIsProjectPopoverOpen(false);
  };

  const handleRemoveProject = () => {
    setSelectedProject(null);
    setLocalSelectedProject('');
  };

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hiddenFileInput = useRef<HTMLInputElement>(null);

  // Hooks

  const { hash } = useLocation();

  // Services and Mutations
  const { createChatRoom } = bebotChatroomService();
  const { upload } = bebotUploadService();

  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);
  const { mutateAsync: uploadMutation, isLoading: isFileUploading } =
    useMutation(upload);

  // Auto-resize textarea
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = 80; // Max height for the textarea
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;

      const isTextOverflowing = textareaRef.current.scrollHeight > maxHeight;
      textareaRef.current.style.overflowY = isTextOverflowing
        ? 'auto'
        : 'hidden';
      setIsOverflowing(isTextOverflowing);
    }
  };

  // Handle typing state with debounce
  const handleTyping = useCallback(() => {
    setIsTyping(true);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to detect when user stops typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 300);
  }, []);

  // Handle uploading files and redirecting to the chat page
  const handleUpload = async (file: File[]) => {
    try {
      const response = await uploadMutation({
        file_upload: file,
        platform: 'unified',
        ...(selectedProject && { project_id: selectedProject.id }),
        logs_parameter: geoInfo
          ? {
              ip: geoInfo.ip,
              city: geoInfo.city,
              region: geoInfo.region,
              country: geoInfo.country,
              country_name: geoInfo.country_name,
              country_code: geoInfo.country_code,
              country_code_iso3: geoInfo.country_code_iso3,
              latitude: geoInfo.latitude,
              longitude: geoInfo.longitude,
            }
          : undefined,
      });

      if (query !== '') {
        sessionStorage.setItem('query', query);
      }

      window.location.href = `${window.location.origin}${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
        response.data.files[0].file_name,
      )}&rid=${response.data.chat_room_id}`;
    } catch (error: any) {
      toast({
        title: 'Error uploading files',
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
      });
    }
  };

  // Handles creating a chatroom if no files are attached and redirecting to the chat page
  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({
        is_ai_search: true,
        ...(selectedModelObject && {
          chatroom_used_model: selectedModelObject,
        }),
        ...(selectedProject && {
          project_id: selectedProject.id,
        }),
      });

      const baseUrl = `${MAIN_ROUTES.CHAT}?search=true&rid=${response.data}`;
      sessionStorage.setItem('query', query);

      window.location.href = `${
        window.location.origin
      }${baseUrl}${selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''}`;
    } catch (error: any) {
      toast({
        title: 'Error creating chatroom',
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
      });
    }
  };

  // Main handler for sending messages
  const handleSend = async () => {
    if (isCreatingChatroom || isFileUploading) return;

    if (fileList.length > 0) {
      await handleUpload(fileList);
    } else if (query.trim()) {
      await handleCreateChatroom();
    }

    setQuery('');
    setIsTyping(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Textarea handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      handleTyping();
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuery(e.target.value);
    handleTyping();
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };
  // End of textarea handlers

  // File attachment button handlers
  const handleFileAttachment = () => {
    setUploadFileOpenInMessageBar(true);

    // if (hiddenFileInput && hiddenFileInput.current) {
    //   hiddenFileInput.current.click();
    // }
  };

  // Removes a file from the file list
  const handleRemoveFile = (name: string) => {
    const filteredFiles = fileList.filter((f) => f.name !== name);
    setFileList([...filteredFiles]);
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }
  };

  // Opens the upload modal for videos
  const handleUploadVideo = () => {
    setModalConfig({
      modalChildren: hash.includes('resumable') ? (
        <ResumableUploadCardModal />
      ) : (
        <UploadTranscoderCard />
      ),

      modalOpen: true,
      onClose: () => {
        reset();
        terminateAllActiveTranscoder();
      },
      modalClass: 'w-full max-w-[570px]',
    });
  };
  // End of file attachment button handlers

  // Auto-resize textarea on query change
  useEffect(() => {
    autoResizeTextarea();
  }, [query]);

  // Store projects data in zustand when it changes
  useEffect(() => {
    if (projectsData) {
      setProjectsData(projectsData);
    }
  }, [projectsData, setProjectsData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={cn(
        'relative flex flex-col items-start w-full max-w-[706px] min-h-[110px] p-4 rounded-2xl bg-home-field transition-all duration-300 ease-in-out',
        isFocused ? 'shadow-messageBarFocused' : 'shadow-sm',
        'hover:shadow-messageBarFocused',
        isMicActive && 'shadow-messageBarFocused',
      )}
    >
      {/* Input Area */}
      <div className="flex-1 relative w-full">
        <textarea
          id="query-bar-textarea-home"
          ref={textareaRef}
          value={query}
          maxLength={54000}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={homeLang.placeholders.searchBar}
          rows={1}
          className="w-full min-h-[38px] resize-none rounded-md border-0 bg-transparent text-sm text-text-paragraph placeholder-placeholder-dark focus:outline-none focus:ring-0 scrollbar overflow-x-hidden leading-[1.5] transition-opacity duration-300 ease-in-out"
          style={{
            opacity: isMicActive ? 0.5 : 1,
            pointerEvents: isMicActive ? 'none' : 'auto',
          }}
        />

        {/* Gradient for the textarea to blur last line of text when overflowing */}
        {isOverflowing && !isTyping && (
          <div
            className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none hidden"
            style={{
              background:
                'linear-gradient(to bottom, transparent 0%, rgb(var(--color-input-and-foreground-main) / 0.8) 70%, rgb(var(--color-input-and-foreground-main)) 100%)',
            }}
          />
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center gap-1 flex-shrink-0 w-full">
        {/* Search Source, Projects, and File Attachment */}
        <motion.div
          className="flex items-center flex-shrink-0"
          animate={{
            opacity: isMicActive ? 0.6 : 1,
            scale: isMicActive ? 0.95 : 1,
          }}
          transition={{
            duration: 0.25,
            ease: [0.4, 0, 0.2, 1],
          }}
          style={{
            pointerEvents: isMicActive ? 'none' : 'auto',
          }}
        >
          {/* Search Source Button */}
          <Popover>
            <TooltipWrapper
              side="bottom"
              content="Sources"
              tooltipContentProps={{ align: 'start' }}
            >
              <PopoverTrigger asChild>
                <Button
                  id="source-button-home"
                  icon={
                    selectedSearchSource ? (
                      <span>{selectedSearchSource.icon}</span>
                    ) : (
                      <SalinaBot className="h-4 w-4" />
                    )
                  }
                  size="sm"
                  variant="ghost"
                  className="text-text-paragraph rounded-lg px-2 hover:bg-hover-button-chat"
                />
              </PopoverTrigger>
            </TooltipWrapper>
            <PopoverContent className="p-4 w-auto" align="start">
              <SearchContent />
            </PopoverContent>
          </Popover>

          {/* Placeholder for Projects */}
          <Popover
            open={isProjectPopoverOpen}
            onOpenChange={setIsProjectPopoverOpen}
          >
            <TooltipWrapper
              side="bottom"
              content="Projects"
              tooltipContentProps={{ align: 'start' }}
            >
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={
                    <FolderLibrary className="text-text-paragraph rounded-lg cursor-pointer size-4" />
                  }
                  className="text-text-paragraph rounded-lg px-2 hover:bg-hover-button-chat"
                />
              </PopoverTrigger>
            </TooltipWrapper>
            <PopoverContent
              className="p-2 w-[240px] rounded-lg"
              side="bottom"
              align="start"
            >
              <ProjectContent
                selectedProject={localSelectedProject}
                onProjectSelect={handleProjectSelect}
                onClose={() => setIsProjectPopoverOpen(false)}
                projectsData={projectsData}
                isLoading={projectsData === undefined}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
              />
            </PopoverContent>
          </Popover>

          {/* File Attachment Button */}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="ml-auto"
              disabled={
                // when maximum files is 1, you can still chose file but will replace the existing file, otherwise this button is disabled
                fileList.length >= MAXIMUM_FILES_UPLOADS &&
                MAXIMUM_FILES_UPLOADS > 1
              }
            >
              <TooltipWrapper
                side="bottom"
                content="Select attachment"
                tooltipContentProps={{ align: 'start' }}
              >
                <Button
                  id="attachments-button-home"
                  variant="ghost"
                  icon={<Plus className="text-text-paragraph size-[18px]" />}
                  size="sm"
                  className="text-text-paragraph rounded-lg px-[6px] hover:bg-hover-button-chat focus-visible:ring-0 focus-visible:ring-transparent focus-visible:outline-none focus:ring-0 focus:outline-none"
                  disabled={
                    fileList.length >= MAXIMUM_FILES_UPLOADS &&
                    MAXIMUM_FILES_UPLOADS > 1
                  }
                />
              </TooltipWrapper>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="bg-home-field border-none shadow-popUpDefault"
            >
              <DropdownMenuGroup>
                <DropdownMenuItem
                  id="add-file-button-home"
                  onClick={handleFileAttachment}
                  disabled={
                    fileList.length > MAXIMUM_FILES_UPLOADS &&
                    MAXIMUM_FILES_UPLOADS > 1
                  }
                  className="gap-2 cursor-pointer"
                >
                  <File width={20} height={20} color="#050505" />
                  {homeLang.searchBar.fileLabel}
                </DropdownMenuItem>
                <DropdownMenuItem
                  id="upload-video-button-home"
                  onClick={handleUploadVideo}
                  className="gap-2 cursor-pointer"
                >
                  <Playlist width={20} height={20} color="#050505" />
                  {homeLang.searchBar.videoLabel}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </motion.div>

        {/* Model Selection, Mic, and Send Button */}
        <div className="flex items-center gap-1 relative">
          {/* selected project */}
          <AnimatePresence mode="wait">
            {selectedProject && !isMicActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: 10 }}
                transition={{
                  duration: 0.2,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="flex items-center gap-2 px-3 py-1 bg-icon-project border-2 border-icon-library rounded-lg"
              >
                <FolderLibrary className="size-4 text-icon-library" />
                <span className="text-sm text-icon-library">
                  {selectedProject.title}
                </span>
                <button
                  type="button"
                  aria-label="Remove selected project"
                  onClick={handleRemoveProject}
                  className="text-icon-library hover:text-icon-library/80 transition-colors duration-150"
                >
                  <FiX size={14} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Model Selection */}
          <AnimatePresence mode="wait">
            {!isMicActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.25,
                  ease: [0.4, 0, 0.2, 1],
                  delay: isMicActive ? 0 : 0.05,
                }}
              >
                <ModelSelection />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Audio Waveform Visualization */}
          <AnimatePresence mode="wait">
            {isMicActive && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, width: 0 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  width: 'auto',
                }}
                exit={{
                  opacity: 0,
                  scale: 0.9,
                  width: 0,
                }}
                transition={{
                  duration: 0.3,
                  ease: [0.4, 0, 0.2, 1],
                  width: { duration: 0.25 },
                }}
                className="flex justify-center overflow-hidden"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.2 }}
                >
                  <AudioWaveform
                    mediaRecorder={mediaRecorder}
                    isRecording={isMicActive}
                    className="flex-1 max-w-md px-1"
                    width={200}
                    height={36}
                    barWidth={2}
                    gap={2}
                    barColor="#32D291"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Voice Input Button */}
          <div className="flex-shrink-0 flex items-center justify-center">
            <MicButton
              id="mic-button-home"
              height={18}
              width={18}
              isDisabled={isFileUploading || isCreatingChatroom}
              voiceTextResponse={(text) => {
                if (text) {
                  setQuery((prevQuery) =>
                    prevQuery ? `${prevQuery} ${text}` : text,
                  );
                }
              }}
              setIsMicActive={setIsMicActive}
              onMediaRecorderChange={setMediaRecorder}
            />
          </div>

          {/* Send Button */}
          <AnimatePresence mode="wait">
            <motion.div
              animate={{
                opacity: isMicActive ? 0.6 : 1,
                scale: isMicActive ? 0.95 : 1,
              }}
              transition={{
                duration: 0.25,
                ease: [0.4, 0, 0.2, 1],
              }}
              style={{
                pointerEvents: isMicActive ? 'none' : 'auto',
              }}
              className="flex-shrink-0 flex items-center justify-center"
            >
              <button
                id="send-button-home"
                type="button"
                className="w-8 h-8 rounded-full transition-all duration-300 bg-accent-main hover:bg-accent-main/80 disabled:bg-disabled-main disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed flex items-center justify-center ml-1"
                onClick={handleSend}
                disabled={
                  (query.trim() === '' && fileList.length === 0) ||
                  fileList.length > 3
                }
              >
                {isCreatingChatroom || isFileUploading ? (
                  <AnimatedLoader
                    className="max-md:h-[24px] max-md:w-[24px] text-white"
                    width="16"
                    height="16"
                  />
                ) : (
                  <Navigation className="text-white size-4" />
                )}
                <p className="sr-only text-xxs">Send</p>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Selected file cards from the file picker */}
      {fileList.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <motion.div layout className="flex items-center gap-2 mb-2">
            {fileList?.map((item: any) => {
              return (
                <UploadFileCards
                  key={item.name}
                  data={item}
                  handleResetInput={() => handleRemoveFile(item.name)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>
      ) : null}

      {/* File input for opening the file picker */}
      <Dialog
        open={uploadFileOpenInMessageBar}
        onOpenChange={(open) => setUploadFileOpenInMessageBar(open)}
      >
        <DialogContent className="p-2 border-stroke-card text-text-paragraph w-full max-w-[570px] focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-transparent focus-visible:border-none">
          <UploadVideo canUploadDocuments uploadFrom="/home" />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default MessageBar;
