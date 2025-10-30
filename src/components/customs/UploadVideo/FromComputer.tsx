/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import ProjectLibrary from '@/assets/icons/ProjectLibrary';
import Upload from '@/assets/icons/Upload';
import ProjectContent from '@/components/customs/Searchbar/ProjectContent';
import { TooltipWrapper } from '@/components/customs/Wrappers';
import { Button } from '@/components/ui';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CONFIG } from '@/config/config';
import { useProjectService } from '@/dataServices/bebot/project';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { MAXIMUM_UPLOADS } from '@/lib/constants';
import {
  extractServerErrorMessage,
  fileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { modalLang } from '@/lib/lang/modalLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { CaretRightIcon } from '@radix-ui/react-icons';
import sign from 'jwt-encode';
import { AlertTriangle } from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import FileUploadInputCard from '../Transcoder/FileUploadInputCard';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';
import SelectedVideo from './SelectedVideo';

interface Props {
  setActiveMode: (mode: 'none' | 'upload' | 'link') => void;
  isInHomeCard?: boolean;
  // setMessages?: React.Dispatch<React.SetStateAction<MessageType[]>>;
  canUploadDocuments?: boolean;
  canUploadVideos?: boolean;
  multipleFiles?: boolean;
  uploadFrom?: '/chat' | '/home';
}

interface Project {
  id: string;
  name: string;
}

const FromComputer = ({
  setActiveMode,
  isInHomeCard,
  canUploadDocuments,
  canUploadVideos,
  multipleFiles,
  uploadFrom,
}: Props) => {
  const {
    closeModal,
    setSelectedPlatform,
    setOpenUploadVideoModal,
    setSelectedSearchSource,
    setShowFilesSidebar,
    setIsFileUploadLoading,
  } = useMainStore([
    'closeModal',
    'setSelectedPlatform',
    'setOpenUploadVideoModal',
    'setSelectedSearchSource',
    'setShowFilesSidebar',
    'setIsFileUploadLoading',
  ]);
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { setMultipleFileId, setCurrentFileId } = useFileStore();
  const {
    uploadVideoModalOpen,
    setUploadVideoModalOpen,
    setIsVideoAttaching,
    setIsFileAttaching,
    uploadFileModalOpen,
    setUploadFileModalOpen,
    setIsUploadingFile,
    isUploadingFile,
    isInModal,
  } = useChatStore([
    'setIsVideoAttaching',
    'setIsFileAttaching',
    'isUploadingFile',
    'uploadVideoModalOpen',
    'setUploadVideoModalOpen',
    'uploadFileModalOpen',
    'setUploadFileModalOpen',
    'setIsUploadingFile',
    'isInModal',
  ]);
  const { selectedAgent } = useAgentListStore(['selectedAgent']);
  const { resetChatWithVideo } = useChatWithVideo();
  const {
    resetState,
    setUploadToApp,
    isVerifyingLink,
    setFileUploadError,
    fileUploadError,
  } = useUploadStore();
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { user } = useAuthStore();
  const { logsParameter: geoInfo } = useLogStore();
  // const { mutateAsync } = useMutation(useUploadVideoFile);
  const { reset: resetZustandBotResponseValue, setBotResponse } =
    useChatBotResponseStore();
  // const { videoUpload } = useUploadFile();
  const { upload } = bebotUploadService();
  const { mutateAsync: uploadMutation } = useMutation(upload);

  const { setShowPip, setIsVideoPlaying } = videoPlayerStore([
    'setShowPip',
    'setIsVideoPlaying',
  ]);
  const { addOperation, removeOperation } = useCriticalOperationsStore();

  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const { theme } = useTheme();
  const location = useLocation();
  const { pathname } = location;
  const isInMyFiles = pathname === '/files';
  const isInHome = pathname.includes('/home');

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isProjectPopoverOpen, setIsProjectPopoverOpen] = useState(false);
  const [localSelectedProject, setLocalSelectedProject] = useState<string>('');
  const [isDragging, setDragging] = useState(false);

  // Add infinite projects fetching
  const { useGetInfiniteProjects } = useProjectService();
  const {
    data: projectsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteProjects(10);
  const { setProjectsData } = useProjectStore();

  // Store projects data in zustand when it changes
  useEffect(() => {
    if (projectsData) {
      setProjectsData(projectsData);
    }
  }, [projectsData, setProjectsData]);

  const handleProjectSelect = (projectId: string, projectName: string) => {
    setLocalSelectedProject(projectId);
    setSelectedProject({ id: projectId, name: projectName });
  };

  const handleUpload = async (file: File[], operationId: string) => {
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
      const roomId = response.data.chat_room_id;

      if (response.data.files.length > 1) {
        const fileIds = response.data.files.map((f) => f.file_id);
        const fileIdsString = `[${fileIds.join(', ')}]`;
        setMultipleFileId(fileIdsString);
        setShowFilesSidebar(true);
      }
      setCurrentFileId(response.data.files[0].file_id);
      setCurrentRoomId(roomId);
      setSelectedPlatform('bebot');
      setShowFilesSidebar(false);
      setIsFileUploadLoading(false);
      removeOperation(operationId);

      window.location.href = `${window.location.origin}${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${response.data.files[0].file_id}&rid=${roomId}`;
      closeModal();
      setVideoLink('');
    } catch (err) {
      const errorMessage = extractServerErrorMessage(err);
      setFileUploadError(
        errorMessage.message ||
          errorMessage.serverResponse ||
          'Failed to upload file. Please try again.',
      );
      setIsUploadingFile(false);
      setLoading(false);
      setFiles([]);

      // Clear error message after upload failure
      setTimeout(() => {
        setFileUploadError('');
      }, 1500);

      console.error(err);
      removeOperation(operationId);
    }
  };

  const uploadChecker = (file: any) => {
    // * when mutiple uploads just return immediately to dont accept new files when reached the limit
    // * change the max upload size to your desire

    if (files.length >= MAXIMUM_UPLOADS) {
      // setError(modalLang.uploadVideo.err.upload.limit);
      return;
    }

    if (!multipleFiles) {
      setFiles([]);
    }

    const isAlreadyUploaded = files.filter(
      (uploaded: IVid) => uploaded.title === file.name,
    ).length;

    if (isAlreadyUploaded)
      return setError(modalLang.uploadVideo.err.upload.exist);

    if (fileTypeChecker(file.name) && canUploadDocuments) {
      handleFileUpload(file);
      setError('');
      return;
    }
    setError(modalLang.uploadVideo.err.upload.fileType);
  };

  const handleFileUpload = (file: any) => {
    const newFile: UploadedFileProps = {
      title: file.name,
      id: Math.random() * 999,
      type: 'file',
      duration: '',
      file,
    };

    if (isInMyFiles || isInHomeCard) {
      newFile.to_be_summarized = true;
    }

    // setFiles([newFile]);
    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    setFiles((prev) => [...prev, newFile]);
  };

  const changeEvent = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // handleVideoFileUpload(arrayOfFiles[0]);
    // uploadChecker(arrayOfFiles[0]);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, multipleFiles ? MAXIMUM_UPLOADS : 1)
      ?.map((file: any) => uploadChecker(file));
  };

  const removeFile = (id: number) => {
    const filtered = files.filter((file: IVid) => file.id !== id);
    setFiles(filtered);
    setError('');
  };

  const submitHandler = (e: any) => {
    e.preventDefault();
    setLoading(false);
    resetChatWithVideo();
    resetState();
    resetZustandBotResponseValue();
    setShowPip(false);

    setSelectedSearchSource(undefined);
    setIsVideoPlaying(false);

    const operationId = `upload-${Date.now()}`;

    addOperation({
      id: operationId,
      type: 'file_upload',
      description: 'Uploading files',
      startedAt: Date.now(),
      uploadId: operationId,
      abortHandler: async () => {
        setIsUploadingFile(false);
        setIsVideoAttaching(false);
        setIsFileAttaching(false);
        setUploadVideoModalOpen(false);
        setUploadFileModalOpen(false);
        setSelectedSearchSource(undefined);
        setShowFilesSidebar(false);
        setCurrentRoomId(undefined);
      },
    });

    if (isInHome && !isInHomeCard) {
      setBotResponse({ isDone: false });
      setIsVideoAttaching(true);
      setIsUploadingFile(true);
      setVideoLink('');

      if (files[0].type === 'file' && canUploadDocuments && !selectedAgent) {
        handleUpload([files[0].file], operationId);
      }
    }

    if (isInHomeCard) {
      if (files[0].type === 'link') return;

      setUploadToApp({ UploadedFiles: files });
      closeModal();
      setOpenUploadVideoModal(true);
      setIsUploadingFile(true);
    }

    if (isInMyFiles) {
      // setFilesFromComputer(files);
      // navigate('/files', {
      //   state: { file: files, selectedModel },
      //   replace: true,
      // });

      setUploadToApp({ UploadedFiles: files });
      closeModal();
    }

    if (uploadFileModalOpen) {
      if (files[0].type === 'video') return;

      setIsFileAttaching(true);
      setUploadFileModalOpen(false);
      setUploadToApp({
        UploadedFiles: files,
      });

      if (!isInModal) {
        closeModal();
      }
    }

    if (uploadVideoModalOpen) {
      if (files[0].type === 'file') return;

      setSelectedPlatform('salina');
      setUploadToApp({
        UploadedFiles: files,
      });
      setUploadVideoModalOpen(false);
      setIsUploadingFile(true);
      setIsVideoAttaching(true);
      closeModal();
    }

    setLoading(true);
  };

  /**
   * This will handle the drop event of the file.
   *
   * @param {DragEvent<HTMLDivElement>} e - accept the drag event
   * @returns {void} This function does not return a value. It either sets an error message or initiates the upload process.
   */
  const dropHandler = (e: any) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);
    // max files = 1
    filesFromDrop.slice(0, 1).map((file: any) => uploadChecker(file));
  };

  // Function to handle drag over
  const dragOver = (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  const acceptedInputFiles = () => {
    let acceptedFiles = '';

    if (canUploadDocuments) {
      acceptedFiles +=
        'application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, ';
    }

    if (canUploadVideos) {
      acceptedFiles +=
        'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv, ';
    }

    return acceptedFiles;
  };

  useEffect(() => {
    setActiveMode(!files.length ? 'none' : 'upload');

    if (files.length >= MAXIMUM_UPLOADS && multipleFiles) {
      setError(modalLang.uploadVideo.err.upload.limit);
    }
  }, [files.length]);

  return (
    <form onSubmit={submitHandler}>
      <label className={cn('', isVerifyingLink && 'pointer-events-none')}>
        {canUploadDocuments && files.length === 0 ? (
          <FileUploadInputCard
            isDragging={isDragging}
            isFfmpegLoaded={false}
            disabled={false}
            changeEvent={changeEvent}
            dragOver={dragOver}
            dropHandler={dropHandler}
            type="document"
            uploadFrom={uploadFrom}
          />
        ) : (
          <div
            id="from-computer-div"
            className={cn(
              'group mb-2 w-full cursor-pointer rounded-lg border border-stroke-card p-4 transition-colors hover:border-primary-500',
              isDragging && 'border-primary-500',
              uploadFrom === '/chat' && 'p-1',
              canUploadDocuments && files.length > 0 && 'hidden',
            )}
            onClick={() => {
              if (canUploadDocuments) {
                return;
              }

              const signedToken = sign(
                { access_token: user.token },
                CONFIG.ACCESS_SECRET,
              );

              if (CONFIG.SALINA_TRANSCODER_URL) {
                window.location.href = `${
                  CONFIG.SALINA_TRANSCODER_URL
                }?token=${signedToken}${
                  pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''
                }`;
              }
            }}
          >
            <Flex variant="startCentered" className="w-full gap-2">
              <Upload
                className={cn(
                  'w-[5rem] [&>path]:fill-icon-main',
                  uploadFrom === '/chat' && '[&>path]:fill-primary-500',
                )} // [&>path]:fill-primary-500
              />
              <div>
                <p className="text-sm font-semibold text-text-paragraph">
                  {uploadFrom === '/chat'
                    ? 'Supported Files'
                    : 'From your local device'}
                </p>
                <p className="text-xs uppercase text-placeholder-dark">
                  {canUploadVideos && modalLang.uploadVideo.validVids}
                  {canUploadDocuments && modalLang.uploadFiles.validFiles}
                </p>
              </div>
              <CaretRightIcon
                className="ml-auto text-text-paragraph"
                width={30}
                height={30}
              />
            </Flex>
            <input
              type="file"
              name="file"
              accept={acceptedInputFiles()}
              multiple={multipleFiles}
              onChange={changeEvent}
              hidden
              value=""
            />
          </div>
        )}
      </label>

      {files?.map((file: IVid, ind) => (
        <SelectedVideo
          key={`file-${ind}`}
          vidInfo={file}
          remove={removeFile}
          isUploadingFile={isUploadingFile}
        />
      ))}

      {!!error.length && (
        <BodyText level={5} className="my-2 font-bold text-red-500">
          {error}
        </BodyText>
      )}

      {fileUploadError && (
        <div className="mb-6 mt-4 rounded-lg border border-[#DD2026] bg-[#F9DCDA] p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#DD2026]" />
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-sm font-medium text-[#DD2026]">
                {fileUploadError}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Use a Project */}
      {!!files.length && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Popover
              open={isProjectPopoverOpen}
              onOpenChange={setIsProjectPopoverOpen}
            >
              <TooltipWrapper side="bottom" content="Use a project">
                <PopoverTrigger asChild>
                  <Button
                    id="project-button-home"
                    icon={
                      <ProjectLibrary className="h-6 w-6 text-text-paragraph" />
                    }
                    size="sm"
                    variant="outline"
                    disabled={loading}
                    className={cn(
                      'focus:stroke-main h-9 rounded-md border-none bg-single-folder text-text-paragraph hover:bg-hover-main',
                      theme !== 'light' && 'bg-[#333333]',
                    )}
                  />
                </PopoverTrigger>
              </TooltipWrapper>
              <PopoverContent
                className="mt-2 w-[240px] rounded-lg border-none bg-home-field p-2"
                side="bottom"
              >
                <ProjectContent
                  selectedProject={localSelectedProject}
                  onProjectSelect={handleProjectSelect}
                  onClose={() => setIsProjectPopoverOpen(false)}
                  projectsData={projectsData}
                  isLoading={!projectsData}
                  fetchNextPage={fetchNextPage}
                  hasNextPage={hasNextPage}
                  isFetchingNextPage={isFetchingNextPage}
                />
              </PopoverContent>
            </Popover>

            {selectedProject && (
              <div className="flex h-9 items-center gap-1 rounded-lg border-2 border-icon-library bg-icon-project px-1">
                <ProjectLibrary className="h-4 w-4 text-icon-library" />
                <span className="text-sm text-icon-library">
                  {selectedProject.name}
                </span>
                <button
                  type="button"
                  aria-label="Remove selected project"
                  onClick={() => setSelectedProject(null)}
                  className="text-icon-library hover:text-icon-library/80"
                >
                  <FiX size={14} />
                </button>
              </div>
            )}
          </div>

          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={loading}
            className="flex-1"
            type="submit"
            loading={loading}
          >
            {loading ? 'Please wait...' : modalLang.uploadVideo.btn}
          </Button>
        </div>
      )}
    </form>
  );
};

export default FromComputer;
