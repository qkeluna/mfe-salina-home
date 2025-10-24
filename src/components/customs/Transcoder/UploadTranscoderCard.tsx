/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import ProjectLibrary from '@/assets/icons/ProjectLibrary';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import TranscoderVModel from '@/core/services/Transcoder';
import { Transcoder } from '@/core/viewmodel/ResumableUpload';
import { useProjectService } from '@/dataServices/bebot/project';
import { userVideoInfoService } from '@/dataServices/salina';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
} from '@/lib/helpers/localforagehelper';
import {
  secondsToDuration,
  uploadFileTypeChecker,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import { transcoderLang } from '@/lib/lang/transcoderLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useAppEvents } from '@/zustand/stores/AppEvents';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@radix-ui/react-popover';
import { motion } from 'framer-motion';
import { AlertTriangle, ClockIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { LuLoader2 } from 'react-icons/lu';
import { useLocation } from 'react-router-dom';
import { useStopwatch } from 'react-timer-hook';
import AnimatedText from '../AnimatedLoader/AnimatedText';
import ProjectContent from '../Searchbar/ProjectContent';
import BodyText from '../Typography/BodyText';
import Heading from '../Typography/Heading';
import SelectedVideo from '../UploadVideo/SelectedVideo';
import LanguageConfigurationModal from '../VideoPlayer/LanguageConfigurationModal';
import { TooltipWrapper } from '../Wrappers';
import FileUploadInputCard from './FileUploadInputCard';

// Define component props

type MessageType =
  | ''
  | 'Uploading'
  | 'Transcoding'
  | 'Done'
  | 'Failed to create process id'
  | 'Failed to upload audio'
  | 'Initializing process';

interface ICurrentStatus {
  success: boolean;
  message: MessageType;
}

interface Props {
  callBackFunc?: () => void;
  disabled?: boolean;
  onReset?: () => void;
  isOnboarding?: boolean;
  activeCard?: 'upload' | 'sample' | null;
}

interface ICurrentError {
  timesRetried: number;
  currentProcess: string;
}

// Error state management
interface ITranscoderError {
  type: 'load' | 'transcode' | 'ffmpeg' | 'general' | 'noAudio';
  message: string;
  retryCount?: number;
  timestamp: Date;
}

const UploadTranscoderCard = ({
  disabled,
  callBackFunc,
  onReset,
  isOnboarding = false,
  activeCard,
}: Props) => {
  const { minutes, seconds, start, reset, pause } = useStopwatch();
  const { reset: resetAppEvents } = useAppEvents(['reset']);
  const { hash } = useLocation();
  const { theme } = useTheme();

  const { addOperation, removeOperation } = useCriticalOperationsStore();
  const { closeModal, setModalConfig } = useMainStore([
    'closeModal',
    'setModalConfig',
  ]);
  const { selectedProject: storeSelectedProject, setProjectsData } =
    useProjectStore();
  const { setVideoLink, setVideoDetails, setOpenLanguageConfigurationModal } =
    transcribeStore([
      'setVideoLink',
      'setVideoDetails',
      'setOpenLanguageConfigurationModal',
    ]);
  const { setVideoJSPlayerRef, setVideoCurrentTime } = videoPlayerStore([
    'setVideoJSPlayerRef',
    'setVideoCurrentTime',
  ]);

  const { useGetInfiniteProjects } = useProjectService();
  const {
    data: projectsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteProjects(10);

  const { getUserVideoInfo } = userVideoInfoService();

  // Store projects data in zustand when it changes
  useEffect(() => {
    if (projectsData) {
      setProjectsData(projectsData);
    }
  }, [projectsData, setProjectsData]);

  // Convert null to undefined for compatibility with ProjectContent props
  const projectDataForComponent = projectsData || undefined;

  const [localSelectedProject, setLocalSelectedProject] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const [isProjectPopoverOpen, setIsProjectPopoverOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const abortBooleanRef = useRef<boolean>(false);

  const { createProcessId, getUploadLinks, promisedUploadRequest } =
    useUploadVideo();

  // const [ffmpegStatus, setFfmpegStatus] = useState<TranscoderStatus>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoURL, setVideoURL] = useState('');
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [isFfmpedLoaded, setIsFfmpedLoaded] = useState(false);

  const [transcodingProgress, seTtranscodingProgress] = useState<number>(0);
  const [currentStatus, setCurrentStatus] = useState<ICurrentStatus>({
    success: true,
    message: '',
  });

  const [isTranscoding, setIsTranscoding] = useState(false);

  const [error, setError] = useState('');

  const [, setcurrentError] = useState<ICurrentError>({
    timesRetried: 0,
    currentProcess: '',
  });

  const [isDragging, setDragging] = useState(false);

  // Enhanced error state
  const [transcoderError, setTranscoderError] =
    useState<ITranscoderError | null>(null);

  const [extractedDuration, setExtractedDuration] = useState<number | null>(
    null,
  );
  const [isConvertingVideo, setIsConvertingVideo] = useState(false);

  const setStatusFn = ({
    success,
    message,
  }: {
    success: boolean;
    message: MessageType;
  }) => {
    setCurrentStatus({
      success,
      message,
    });
  };

  const handleReset = () => {
    pause(); // Optional, but makes intention clear
    reset(undefined, false); // Reset and make sure it doesn't auto-start
  };

  const ResumableUpload: Transcoder = useMemo(
    () =>
      new TranscoderVModel({
        onError: () => {
          setTranscoderError({
            type: 'load',
            message:
              'Failed to load FFmpeg. Please check your connection and try again.',
            timestamp: new Date(),
          });
          setStatusFn({
            success: false,
            message: 'Failed to create process id',
          });
          closeModal();
          toast({
            title: 'Error',
            description: 'Failed to load ffmpeg, please try again.',
            variant: 'destructive',
            duration: 3000,
          });
        },
      }),
    [],
  );

  const uploadMp3Process_Resumable = async (params: {
    process_id: string;
    audioBlob: Blob;
    decodedToken?: string;
    fileName: string;
    operationId?: string;
  }) => {
    try {
      if (abortBooleanRef.current) {
        return;
      }
      setStatusFn({
        success: true,
        message: 'Uploading',
      });
      const fileType = uploadFileTypeChecker(params.fileName);
      const fileSize = params.audioBlob.size;

      // setuploadMp3ListenerTriggered(true);
      // setprocessLabelTrigger('Uploading audio', false);
      const currentProjectId = storeSelectedProject?.id || localSelectedProject;
      abortControllerRef.current = new AbortController();

      await getUploadLinks(
        {
          process_id: params.process_id,
          extension: 'mp3',
          // extension: getFileExtension(params.fileName),
          file_size: fileSize,
        },
        { signal: abortControllerRef.current?.signal },
      ).then((response) => {
        setStatusFn({
          success: true,
          message: 'Uploading',
        });
        // setuploadManifest((prev) => ({
        //   ...prev,
        //   audio: {
        //     blob: params.audioBlob,
        //     uploadURL: response.presigned_url[0],
        //     isUploaded: false,
        //   },
        // }));
        promisedUploadRequest(
          response.presigned_url[0],
          params.audioBlob,
          null,
          abortControllerRef.current?.signal,
        ).then(async () => {
          setStatusFn({
            success: true,
            message: 'Done',
          });

          await getUserVideoInfo({ _id: params.process_id });

          if (params.operationId) {
            removeOperation(params.operationId);
          }

          setOpenLanguageConfigurationModal(true);

          setModalConfig({
            modalChildren: (
              <LanguageConfigurationModal
                process_id={params.process_id}
                fileType={fileType}
                fileSize={fileSize}
                currentProjectId={currentProjectId}
                file={files[0].type === 'video' ? files[0] : undefined}
              />
            ),
            modalOpen: true,
            onClose: () => {
              setVideoLink('');
              setVideoDetails(undefined);
              setVideoJSPlayerRef(null);
              setVideoCurrentTime(0);
              resetAppEvents();
              setOpenLanguageConfigurationModal(false);
            },
            modalClass: 'w-full max-w-[570px] bg-onboarding-background',
          });
        });
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: err.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });

      if (params.operationId) {
        removeOperation(params.operationId);
      }
    }
  };

  const abortApiCall = () => {
    abortControllerRef.current?.abort();
    abortBooleanRef.current = true;
  };

  // Enhanced error handling in loadFfmpeg
  const loadFfmpeg = async () => {
    let isTranscodingStarted = false;

    ResumableUpload.checkLogs(
      (progress: number) => {
        // Only start tracking progress after actual transcoding
        if (progress > 0.01) {
          isTranscodingStarted = true;
        }

        // Only update progress if in the transcoding phase
        if (isTranscodingStarted && progress <= 1) {
          if (progress === 1) {
            setIsTranscoding(false);
            setTranscoderError(null);
            seTtranscodingProgress(100);
          } else {
            seTtranscodingProgress(Math.ceil(progress * 100));
          }
        }
      },
      (text) => {
        if (CONFIG.isDevelopment) {
          console.warn('FFmpeg log:', text);
        }

        // Look for transcoding start indicators
        if (text.includes('Stream mapping:') || text.includes('Output #0')) {
          isTranscodingStarted = true;
        }
      },
      (error_message) => {
        setTranscoderError({
          type: 'ffmpeg',
          message: error_message,
          timestamp: new Date(),
        });
        setcurrentError({
          timesRetried: 3,
          currentProcess: error_message,
        });
        setStatusFn({
          success: false,
          message: 'Failed to upload audio',
        });
      },
    );

    ResumableUpload.onStatusChange((status) => {
      if (status === 'loaded') {
        setIsFfmpedLoaded(ResumableUpload.isLoaded);
        // Clear load errors when successfully loaded
        if (transcoderError?.type === 'load') {
          setTranscoderError(null);
        }
      } else if (status === 'terminated') {
        setTranscoderError({
          type: 'general',
          message: 'Transcoder was terminated unexpectedly',
          timestamp: new Date(),
        });
        abortApiCall();
        setIsFfmpedLoaded(false);
      }
    });
  };

  // Enhanced transcoding with better error handling
  const handleTranscoding = async ({
    processId,
    operationId,
  }: {
    processId: string;
    operationId?: string;
  }) => {
    try {
      setStatusFn({
        success: true,
        message: 'Transcoding',
      });

      // Clear any previous transcoding errors
      if (transcoderError?.type === 'transcode') {
        setTranscoderError(null);
      }

      const fileType = files[0].type;

      if (fileType === 'video') {
        const uploadFileType = uploadFileTypeChecker(files[0].title);

        if (uploadFileType === 'audio' && hash !== '#audio') {
          const uploadFile = files[0].file;

          if (!uploadFile) return;

          const Uint8ArrayFile = await uploadFile.arrayBuffer();

          const uint8Array = new Uint8Array(Uint8ArrayFile);

          const audioBlob = new Blob([uint8Array], {
            type: 'audio/mp3',
          });

          persistAudioBase64IDB(processId!, audioBlob);
          uploadMp3Process_Resumable({
            process_id: processId,
            audioBlob,
            // decodedToken: user.token,
            fileName: files[0].title || '',
            operationId,
          });
          seTtranscodingProgress(100);
          return;
        }

        setIsTranscoding(true);

        try {
          const data = await ResumableUpload.processMedia(files[0].file!);

          const audioBlob = new Blob([data], { type: 'audio/mp3' }); // or 'audio/mp3', etc.

          const audioFile = new File(
            [audioBlob],
            files[0].file?.name || 'transcoded-audio.webm',
            {
              type: 'audio/mp3',
            },
          );

          uploadMp3Process_Resumable({
            process_id: processId,
            audioBlob,
            // decodedToken: user.token,
            fileName: files[0].title || '',
            operationId,
          });

          const newAudioBlob = new Blob([audioFile], { type: 'audio/webm' });
          const newVideoBlob = new Blob([files[0].file!], {
            type: 'video/webm',
          });

          persistVideoBase64IDB(processId!, newVideoBlob);
          persistAudioBase64IDB(processId!, newAudioBlob);
        } catch (transcodingError) {
          const errorMessage =
            transcodingError instanceof Error
              ? transcodingError.message
              : 'Unknown error';

          const errorType: ITranscoderError['type'] = 'transcode';
          let displayMessage = transcoderLang.errors.transcode;

          // Check for specific no-audio error
          if (
            errorMessage.includes('no audio track') ||
            errorMessage.includes('audio for transcription')
          ) {
            displayMessage = transcoderLang.errors.noAudio;
          }

          setTranscoderError({
            type: errorType,
            message: displayMessage,
            timestamp: new Date(),
          });

          setStatusFn({
            success: false,
            message: 'Failed to upload audio',
          });
          setIsTranscoding(false);

          if (operationId) {
            removeOperation(operationId);
          }
          throw transcodingError;
        }
      }
    } catch (error) {
      setStatusFn({
        success: false,
        message: 'Failed to upload audio',
      });

      if (operationId) {
        removeOperation(operationId);
      }
    }
  };

  // Extract video duration using the Transcoder service
  const extractDuration = async (file: File): Promise<number> => {
    try {
      const duration = await ResumableUpload.extractDuration(file);
      setExtractedDuration(duration);
      return duration;
    } catch (error) {
      console.error('Error extracting duration:', error);
      return 0;
    }
  };

  const createProcessID_Resumable = async () => {
    const operationId = `transcode-${Date.now()}`;

    if (!files.length) {
      setError('No file selected');
      return;
    }

    addOperation({
      id: operationId,
      type: 'transcoding',
      description: 'Transcoding video',
      startedAt: Date.now(),
      abortHandler: async () => {
        await abortApiCall();
      },
    });

    const fileType = files[0].type;
    let blobFile: Blob | null = null;
    let duration = extractedDuration || 0;

    if (fileType === 'video' && files[0].file) {
      const { file } = files[0];
      blobFile = new Blob([file], {
        type: fileType || file.type || 'video/mp4',
      });

      if (!duration || duration <= 0) {
        try {
          setStatusFn({
            success: true,
            message: 'Initializing process',
          });
          duration = await extractDuration(file);
          setExtractedDuration(duration);
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : 'Failed to extract video metadata';
          setStatusFn({
            success: false,
            message: 'Failed to create process id',
          });
          setError(errorMessage);
          removeOperation(operationId);
          return;
        }
      }
    }

    // Validate duration before proceeding
    if (!duration || duration <= 0 || Number.isNaN(duration)) {
      setStatusFn({
        success: false,
        message: 'Failed to create process id',
      });
      setError('Invalid video duration. Please try another file.');
      removeOperation(operationId);
      return;
    }

    setIsTranscoding(true);

    setStatusFn({
      success: true,
      message: 'Initializing process',
    });

    try {
      const response = await createProcessId({
        file_size: blobFile?.size || 0,
        transcription_name: files[0].title || 'transcription',
        duration_in_seconds: duration,
      });

      const { process_id } = response;
      await handleTranscoding({
        processId: process_id,
        operationId,
      });
    } catch (err) {
      pause();
      setStatusFn({
        success: false,
        message: 'Failed to create process id',
      });
      setIsTranscoding(false);
      removeOperation(operationId);
    }
  };

  const submitHandler = (e: any) => {
    e.preventDefault();
    callBackFunc?.();
    createProcessID_Resumable();
    start();

    setStatusFn({
      success: true,
      message: 'Transcoding',
    });
  };

  const setUploadVideo = ({ file }: { file: File }) => {
    const slicedfile = file;
    const blob = new Blob([slicedfile], { type: slicedfile.type });
    const url = URL.createObjectURL(blob);
    setVideoURL(url);
    // setFile(slicedfile);
    // setuploadManifest((prev) => ({
    //   ...prev,
    //   video: blob,
    // }));
  };

  const handleVideoConversion = async (file: File): Promise<Uint8Array> => {
    try {
      const convertedData = await ResumableUpload.convertToMp4(
        file,
        (progress: number) => {
          console.warn(`Conversion progress: ${Math.round(progress * 100)}%`);
        },
      );
      return convertedData;
    } catch (error) {
      console.error('Conversion failed:', error);
      throw error;
    }
  };

  // Function to handle video file upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const handleVideoFileUpload = async (file: File) => {
    handleReset();
    setUploadVideo({ file });

    let processedFile = file;
    let processDuration: number | null = null;

    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';

    // check if the file extension should be converted to mp4
    if (modalLang.uploadVideo.convertFormats.includes(fileExtension)) {
      try {
        setStatusFn({
          success: true,
          message: 'Initializing process',
        });

        start();
        setIsConvertingVideo(true);

        processDuration = await extractDuration(file);
        setExtractedDuration(processDuration);

        const convertedData = await handleVideoConversion(file);

        // create a Blob from the Uint8Array then create a File from the Blob
        const convertedBlob = new Blob([new Uint8Array(convertedData)], {
          type: 'video/mp4',
        });
        const newFileName = file.name.replace(/\.[^/.]+$/, '.mp4');
        processedFile = new File([convertedBlob], newFileName, {
          type: 'video/mp4',
        });

        if (!processedFile || processedFile.size === 0) {
          throw new Error('Conversion produced invalid file');
        }

        setUploadVideo({ file: processedFile });

        // uncomment to test download the converted video
        // const downloadUrl = URL.createObjectURL(processedFile);
        // const a = document.createElement('a');
        // a.href = downloadUrl;
        // a.download = processedFile.name || 'converted-video.mp4';
        // document.body.appendChild(a);
        // a.click();
        // document.body.removeChild(a);
        // URL.revokeObjectURL(downloadUrl);

        seTtranscodingProgress(0);
        setIsTranscoding(false);
        setIsConvertingVideo(false);

        reset(undefined, false);
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Failed to process video file';
        setError(errorMessage);
        setStatusFn({
          success: false,
          message: 'Failed to create process id',
        });

        seTtranscodingProgress(0);
        setIsTranscoding(false);
        setIsConvertingVideo(false);

        reset(undefined, false);
        return;
      }
    }

    // Validate duration
    let videoDuration = processDuration;

    if (!videoDuration) {
      const videoUrl = URL.createObjectURL(processedFile);
      const video = document.createElement('video');
      video.src = videoUrl;

      await new Promise<void>((resolve) => {
        video.onloadedmetadata = () => {
          videoDuration = video.duration;
          URL.revokeObjectURL(videoUrl);
          resolve();
        };
        video.onerror = () => {
          URL.revokeObjectURL(videoUrl);
          resolve();
        };
      });
    }

    if (!videoDuration || videoDuration < 30) {
      setError(
        'Please ensure that the video duration is a minimum of 30 seconds or longer.',
      );
      return;
    }

    // Create video entry with processed file
    const videoUrl = URL.createObjectURL(processedFile);
    const newVid: UploadedFileProps = {
      title: processedFile.name,
      id: Math.random() * 999,
      blobLink: videoUrl,
      duration: secondsToDuration(videoDuration),
      file: processedFile,
      type: 'video',
    };

    setFiles((prev) => [...prev, newVid]);
    setError('');

    setStatusFn({
      success: true,
      message: '',
    });

    seTtranscodingProgress(0);
    setIsTranscoding(false);
  };

  // Function to check file before upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const uploadChecker = (file: any) => {
    // * when mutiple uploads just return immediately to dont accept new files when reached the limit
    // * change the max upload size to your desire

    if (files.length >= 1) {
      // setError(modalLang.uploadVideo.err.upload.limit);
      return;
    }

    const isAlreadyUploaded =
      files.filter((uploaded: IVid) => uploaded.title === file.name).length > 0;

    if (isAlreadyUploaded) {
      setError('Duplicate files are not accepted.');
      return;
    }

    if (videoFileTypeChecker(file.name)) {
      handleVideoFileUpload(file);
      callBackFunc?.();
      setError('');
      return;
    }

    setError('Invalid file type');
  };

  // Function to handle file drop
  const dropHandler = (e: any) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);

    // eslint-disable-next-line @typescript-eslint/no-shadow
    filesFromDrop.slice(0, 1).map((file: any) => uploadChecker(file));
  };

  // Function to handle drag over
  const dragOver = (e: React.DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  // Function to handle change event
  const changeEvent = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTranscoderError(null); // always reset the error after file upload

    e.preventDefault();

    const filesFromInput: any = e.target.files;
    const arrayOfFiles = Array.from(filesFromInput);

    // handleVideoFileUpload(arrayOfFiles[0]);
    // uploadChecker(arrayOfFiles[0]);

    // * uncomment the bottom line and comment the top line if you want to
    // * make multiple upload.
    arrayOfFiles
      .slice(0, 1)
      ?.map((slicedfile: any) => uploadChecker(slicedfile));
  };

  const removeFile = useCallback((id: number) => {
    const filtered = files.filter((file: IVid) => file.id !== id);
    setFiles(filtered);
    setError('');
    setTranscoderError(null);
    setExtractedDuration(null);

    seTtranscodingProgress(0);
    setIsTranscoding(false);

    setStatusFn({
      success: true,
      message: '',
    });

    ResumableUpload.terminate(false);
    setIsFfmpedLoaded(false);
    setTranscoderError(null);
    abortApiCall();

    setTimeout(() => {
      ResumableUpload.reload();
      handleReset();
      abortControllerRef.current = null;
      abortBooleanRef.current = false;
    }, 1000);
  }, []);

  const buttonStatusFn = () => {
    if (!currentStatus.success) {
      return 'Retry';
    }
    if (transcodingProgress > 0 || isTranscoding) {
      return 'Please wait...';
    }
    return 'Upload';
  };

  const handleProjectSelect = (projectId: string) => {
    setLocalSelectedProject(projectId);
    // Find the project title from the data
    const allProjects =
      projectsData?.pages.flatMap((page) => page.data || []) || [];
    const project = allProjects.find((p) => p.id === projectId);
    if (project) {
      setSelectedProject({ id: projectId, title: project.name });
    }
  };

  useEffect(() => {
    loadFfmpeg();
  }, []);

  return (
    <div
      className={cn(
        'w-full min-w-0',
        (!isOnboarding || activeCard === 'upload') &&
          'xs:px-10 px-4 py-4 pb-6 sm:px-6',
        isOnboarding && activeCard !== 'upload' && 'h-full',
      )}
    >
      {videoURL !== '' && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          ref={videoRef}
          controls
          src={videoURL}
          height={0}
          width={0}
          className="sr-only opacity-0"
          title={files[0]?.title || 'input.mp4'}
        />
      )}
      {/* HEADINGS */}
      {!isOnboarding && (
        <div className="text-center">
          <Heading
            level={2}
            className="!lg:text-2xl mb-2 pt-0 text-center !text-2xl font-semibold leading-[1.4] sm:pt-12 md:pt-12 lg:pt-0"
          >
            {modalLang.uploadFiles.heading}
          </Heading>

          <div className="flex flex-col items-center justify-center">
            <p className="text-xs font-normal text-placeholder-dark">
              {modalLang.uploadVideo.subSubHeading1}
            </p>
            <p className="text-xs font-normal text-placeholder-dark">
              {modalLang.uploadVideo.subSubHeading2}
            </p>
          </div>
          <br />
        </div>
      )}

      {/* UPLOAD FROM COMPUTER */}
      <form
        onSubmit={submitHandler}
        className={cn('', isOnboarding && 'h-full')}
      >
        {files.length === 0 && (
          <label className={cn('', isOnboarding && 'h-full')}>
            {isFfmpedLoaded ? (
              <FileUploadInputCard
                isDragging={isDragging}
                isFfmpegLoaded={isFfmpedLoaded}
                disabled={disabled || isConvertingVideo}
                changeEvent={changeEvent}
                dragOver={dragOver}
                dropHandler={dropHandler}
                type="media"
                isOnboarding={isOnboarding}
              />
            ) : (
              <div className="flex h-[190px] w-full items-center justify-center">
                {isFfmpedLoaded ? (
                  <p className="text-xs font-bold text-red-500">
                    Failed to load ffmpeg. Please try again.
                  </p>
                ) : (
                  <motion.div
                    className="opacity-[0.5]"
                    animate={{
                      rotate: -360,
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                    }}
                  >
                    <LuLoader2 size={35} className="text-text-paragraph" />
                    {/* <LoaderCircle size={35} className="text-text-paragraph" /> */}
                  </motion.div>
                )}
              </div>
            )}
          </label>
        )}

        {files?.map((item: IVid, ind) => (
          <SelectedVideo
            key={`file-${ind}`}
            vidInfo={item}
            remove={removeFile}
            isModal
            progress={transcodingProgress}
            reset={onReset}
            activeCard={activeCard}
          />
        ))}

        {currentStatus.message && !transcoderError && (
          <div className="my-2 mb-2 flex items-center gap-1 text-xs text-placeholder-dark">
            <p className="flex h-[1.2rem] items-center gap-1">
              <ClockIcon className="h-4 w-4" />
              <span>
                {minutes.toString().padStart(2, '0')}:
                {seconds.toString().padStart(2, '0')}
              </span>
              {' - '}
            </p>

            {isConvertingVideo ? (
              <AnimatedText />
            ) : (
              <span
                className={cn(
                  'text-[.7rem]',
                  !currentStatus?.success && 'text-red-500',
                )}
              >
                {currentStatus?.message}
              </span>
            )}
          </div>
        )}

        {/* Error Display */}
        {transcoderError && files.length > 0 && (
          <div className="mb-6 mt-4 rounded-lg border border-[#DD2026] bg-[#F9DCDA] p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#DD2026]" />
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-sm font-medium text-[#DD2026]">
                  {transcoderError.type === 'load' && 'Loading Error'}
                  {transcoderError.type === 'transcode' && 'Processing Error'}
                  {transcoderError.type === 'ffmpeg' && 'Engine Error'}
                  {transcoderError.type === 'general' && 'Upload Error'}
                  {transcoderError.type === 'noAudio' && 'No Audio Error'}
                </p>
                <p className="text-sm text-[#DD2026]">
                  {transcoderLang.errors[transcoderError.type]}
                </p>
                {transcoderError.retryCount &&
                  transcoderError.retryCount > 0 && (
                    <p className="mt-1 text-xs text-[#DD2026]">
                      Retry attempt: {transcoderError.retryCount}
                    </p>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* Existing error display for backward compatibility */}
        {!!error.length && !transcoderError && (
          <BodyText level={5} className="my-2 font-bold !text-red-500">
            {error}
          </BodyText>
        )}

        {!!files.length && (
          <div className="mt-6 flex gap-2">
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
                    projectsData={projectDataForComponent}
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
                    {selectedProject.title}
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
              disabled={
                (transcodingProgress > 0 || isTranscoding) &&
                currentStatus.success
              }
              className="flex-1"
              type="submit"
            >
              {buttonStatusFn()}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};

export default UploadTranscoderCard;
