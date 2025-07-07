/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import UploadFileCard from '@/assets/icons/UploadFileCard';
import { Button } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';
import TranscoderVModel from '@/core/services/Transcoder';
import { Transcoder } from '@/core/viewmodel/ResumableUpload';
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
import { modalLang } from '@/lib/lang/modalLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { ClockIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LuLoader2 } from 'react-icons/lu';
import { useStopwatch } from 'react-timer-hook';
import CreateProjectModal from '../Project/CreateProjectModal';
import BodyText from '../Typography/BodyText';
import Heading from '../Typography/Heading';
import SelectedVideo from '../UploadVideo/SelectedVideo';

// Define component props

type MessageType =
  | ''
  | 'Uploading'
  | 'Transcoding'
  | 'Done'
  | 'Failed to create process id'
  | 'Failed to upload audio'
  | 'Initializing process';

interface ProjectOption {
  id: string;
  title: string;
}

interface ICurrentStatus {
  success: boolean;
  message: MessageType;
}

interface Props {
  callBackFunc?: () => void;
  disabled?: boolean;
  onReset?: () => void;
}

interface ICurrentError {
  timesRetried: number;
  currentProcess: string;
}

const UploadTranscoderCard = ({ disabled, callBackFunc, onReset }: Props) => {
  const { minutes, seconds, start, reset, pause } = useStopwatch();
  const { theme } = useTheme();

  const { closeModal } = useMainStore(['closeModal']);

  const abortControllerRef = useRef<AbortController | null>(null);
  const abortBooleanRef = useRef<boolean>(false);

  const { createProcessId, getUploadLinks, promisedUploadRequest } =
    useUploadVideo();

  // const [ffmpegStatus, setFfmpegStatus] = useState<TranscoderStatus>('');

  const ResumableUpload: Transcoder = useMemo(
    () =>
      new TranscoderVModel({
        onError: () => {
          closeModal();
          toast({
            title: 'Error',
            description: 'Failed to load ffmpeg, please try again.',
            variant: 'destructive',
          });
        },
      }),
    [],
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoURL, setVideoURL] = useState('');
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [isFfmpedLoaded, setIsFfmpedLoaded] = useState(false);

  const [transcodingProgress, seTtranscodingProgress] = useState<number>(0);
  const [currentStatus, setCurrentStatus] = useState<ICurrentStatus>({
    success: true,
    message: '',
  });

  // const [currentProcessId, setCurrentProcessId] = useState<string | null>(null);

  const [isTranscoding, setIsTranscoding] = useState(false);

  const [error, setError] = useState('');

  const [_, setcurrentError] = useState<ICurrentError>({
    timesRetried: 0,
    currentProcess: '',
  });

  const [isDragging, setDragging] = useState(false);

  const [selectedProject, setSelectedProject] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [lastSelectedProject, setLastSelectedProject] = useState<string>('');

  const projectOptions: ProjectOption[] = [
    { id: 'Salina', title: 'Salina' },
    { id: 'gen-ai', title: 'Gen AI Solutions Architecture' },
    { id: 'scoup', title: 'SCOUP' },
    { id: 'prompt-eng', title: 'Prompt Engineering' },
  ];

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

  const uploadMp3Process_Resumable = async (params: {
    process_id: string;
    audioBlob: Blob;
    decodedToken?: string;
    fileName: string;
  }) => {
    try {
      // if (abortBooleanRef.current) {
      //   return;
      // }
      setStatusFn({
        success: true,
        message: 'Uploading',
      });
      const fileType = uploadFileTypeChecker(params.fileName);
      const fileSize = params.audioBlob.size;

      // setuploadMp3ListenerTriggered(true);
      // setprocessLabelTrigger('Uploading audio', false);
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
        ).then(() => {
          setStatusFn({
            success: true,
            message: 'Done',
          });

          setTimeout(() => {
            window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${params.process_id}&tmpFileId=${123}&fileType=${fileType}&fileSize=${fileSize}`;
          }, 500);
        });
      });
    } catch (err) {
      console.log(err);
    }
  };

  const abortApiCall = () => {
    abortControllerRef.current?.abort();
    abortBooleanRef.current = true;
  };

  const loadFfmpeg = async () => {
    // retryCount = 0
    // const MAX_RETRIES = 3;

    ResumableUpload.checkLogs(
      (progress: number) => {
        if (progress === 100) {
          setIsTranscoding(false);
        }

        if (progress <= 1) {
          seTtranscodingProgress(Math.ceil(Math.abs(progress) * 100));
        }
      },
      (text) => {
        console.log(text);
      },
      (error_message) => {
        //   setisProcessStarted(false);
        setcurrentError({
          timesRetried: 3,
          currentProcess: error_message,
        });
      },
    );

    ResumableUpload.onStatusChange((status) => {
      // setFfmpegStatus(status);
      if (status === 'loaded') {
        setIsFfmpedLoaded(ResumableUpload.isLoaded);
      } else if (status === 'terminated') {
        abortApiCall();
        setIsFfmpedLoaded(false);
      }
    });

    // // setLoaded(true);
    // const intervalLoadChecker = setInterval(() => {
    //   if (ResumableUpload.isLoaded) {
    //     clearInterval(intervalLoadChecker);
    //   }
    // }, 1000);
  };

  const handleTranscoding = async ({ processId }: { processId: string }) => {
    setStatusFn({
      success: true,
      message: 'Transcoding',
    });

    const fileType = files[0].type;

    if (fileType === 'video') {
      const uploadFileType = uploadFileTypeChecker(files[0].title);

      if (uploadFileType === 'audio') {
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
        });
        seTtranscodingProgress(100);
        return;
      }

      setIsTranscoding(true);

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
      });

      const newAudioBlob = new Blob([audioFile], { type: 'audio/webm' });
      const newVideoBlob = new Blob([files[0].file!], { type: 'video/webm' });

      persistVideoBase64IDB(processId!, newVideoBlob);
      persistAudioBase64IDB(processId!, newAudioBlob);
    }
  };

  const createProcessID_Resumable = async () => {
    if (videoRef.current) {
      const fileType = files[0].type;

      let blobFile: Blob | null = null;

      if (fileType === 'video') {
        const { file } = files[0];
        blobFile = new Blob([file!], {
          type: fileType || file?.type || 'video/mp4',
        });
      }
      setIsTranscoding(true);

      setStatusFn({
        success: true,
        message: 'Initializing process',
      });

      try {
        const response = await createProcessId({
          file_size: blobFile?.size || 0,
          transcription_name: videoRef.current.title,
          duration_in_seconds: videoRef.current.duration,
        });

        const { process_id } = response;
        // setCurrentProcessId(process_id);
        handleTranscoding({ processId: process_id });
      } catch (err) {
        pause();
        setStatusFn({
          success: false,
          message: 'Failed to create process id',
        });
        // setisProcessIdtriggered(false);
        // setprocessLabelTrigger('Initializing process', true);
        // console.log(err);
      }
    }
  };

  const submitHandler = (e: any) => {
    e.preventDefault();

    callBackFunc?.();

    // setLoading(true);
    // setisProcessStarted(true);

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

  // Function to handle video file upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const handleVideoFileUpload = (file: File) => {
    handleReset();

    setUploadVideo({ file });

    if (
      file.name.includes('.flv') ||
      file.name.includes('.avi') ||
      file.name.includes('.wmv')
    ) {
      const newVid: UploadedFileProps = {
        title: file.name,
        id: Math.random() * 999,
        blobLink: '',
        duration: '',
        type: 'video',
        file,
      };
      // * uncomment the bottom line and comment the top line if you want to
      // * make multiple upload.
      setFiles((prev) => [...prev, newVid]);
      return;
    }

    const videoUrl = URL.createObjectURL(file);

    const video = document.createElement('video');
    video.src = videoUrl;

    // eslint-disable-next-line consistent-return
    video.onloadedmetadata = () => {
      const { duration } = video;

      if (duration === Infinity || Number.isNaN(duration)) {
        return setError('Invalid video file.');
      }

      if (video.duration < 30) {
        return setError(
          'Please ensure that the video duration is a minimum of 30 seconds or longer.',
        );
      }

      const newVid: UploadedFileProps = {
        title: file.name,
        id: Math.random() * 999,
        blobLink: videoUrl,
        duration: secondsToDuration(duration),
        file,
        type: 'video',
      };

      //   if (isInMyFiles || isInHomeCard) {
      //     newVid.to_be_summarized = true;
      //   }

      // setFiles([newVid]);
      // * uncomment the bottom line and comment the top line if you want to
      // * make multiple upload.
      setFiles((prev) => [...prev, newVid]);
    };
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

    seTtranscodingProgress(0);
    setIsTranscoding(false);

    setStatusFn({
      success: true,
      message: '',
    });

    ResumableUpload.terminate(false);
    setIsFfmpedLoaded(false);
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
    if (projectId === 'new-project') {
      setLastSelectedProject(selectedProject); // Store the last selection
      setIsCreateModalOpen(true);
      return;
    }
    setSelectedProject(projectId);
  };

  const handleModalClose = () => {
    setIsCreateModalOpen(false);
    setSelectedProject(lastSelectedProject); // Restore the last selection
  };

  useEffect(() => {
    loadFfmpeg();
  }, []);

  return (
    <div className="w-full py-4 px-4 pb-6 sm:px-6 xs:px-10 min-w-0">
      {videoURL !== '' && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          ref={videoRef}
          controls
          src={videoURL}
          height={0}
          width={0}
          className="opacity-0"
          title={files[0]?.title || 'input.mp4'}
        />
      )}
      {/* HEADINGS */}
      <div className="text-center">
        <Heading
          level={2}
          className="text-center !text-2xl !lg:text-2xl leading-[1.4] font-semibold mb-2 sm:pt-12 md:pt-12 lg:pt-0 pt-0"
        >
          {modalLang.uploadFiles.heading}
        </Heading>

        {/* <SubHeading
          level={5}
          className="text-center mb-2 text-[#697586] font-medium"
        >
          {modalLang.uploadVideo.subHeading}
        </SubHeading> */}
        {/* <br /> */}
        <div className="flex flex-col items-center justify-center">
          <p className="text-xs text-placeholder-dark font-normal">
            {modalLang.uploadVideo.subSubHeading1}
          </p>
          <p className="text-xs text-placeholder-dark font-normal">
            {modalLang.uploadVideo.subSubHeading2}
          </p>
        </div>
        <br />
      </div>

      {/* UPLOAD FROM COMPUTER */}
      <form onSubmit={submitHandler}>
        {files.length === 0 && (
          <label>
            {isFfmpedLoaded ? (
              <div
                id="transcoder-input-file-upload"
                className={cn(
                  'flex flex-col items-center justify-center gap-4 w-full mb-2 cursor-pointer rounded-lg border border-dashed p-10 transition-colors hover:border-primary-500 border-gray-500 group duration-200 hover:bg-home-card',
                  isDragging && 'border-primary-500 bg-home-card',
                  !isFfmpedLoaded && 'opacity-[0.5] pointer-events-none',
                  disabled && 'opacity-50 pointer-events-none',
                )}
                style={
                  {
                    '--transision-value': '200',
                    '--hover-translate-x': '1.8rem',
                    '--hover-translate-y': '0.5rem',
                  } as React.CSSProperties
                }
                onDragOver={(e) => dragOver(e, true)}
                onDragLeave={(e) => dragOver(e, false)}
                onDrop={dropHandler}
              >
                {/* <UploadCircle
                  className={cn(
                    'text-[#141B34]',
                    theme !== 'light' && 'text-icon-main',
                  )}
                /> */}

                <UploadFileCard
                  isDraggingFile={isDragging}
                  cardBackgroundColor={
                    theme === 'light' ? '#FFFFFF' : '#2B2A27'
                  }
                  cardBorderColor={theme === 'light' ? '#EDEDED' : '#6C6A60'}
                  iconColor={theme === 'light' ? '#333333' : '#FAFAFA'}
                />

                <div className="flex flex-col items-center justify-center gap-1">
                  <p className="text-base font-medium leading-[1.8]">
                    Upload file
                  </p>
                  <p className="text-sm leading-[1.8]">
                    Click to browse or or drag and drop files here
                  </p>
                  <p
                    className={cn(
                      '!text-xxs uppercase text-[#697586CC] break-words text-center mt-1',
                      theme !== 'light' && 'text-placeholder-main',
                    )}
                  >
                    AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV, WAV,
                    WEBM, WMV
                  </p>
                </div>

                <input
                  disabled={!isFfmpedLoaded || disabled}
                  type="file"
                  name="file"
                  accept="audio/aac, .aac, .avi, .ogg, video/x-flv, video/quicktime, video/mp4, audio/mpeg, audio/mp3, audio/wav, audio/webm, audio/ogg, video/webm, video/ogg"
                  multiple={false}
                  onChange={changeEvent}
                  hidden
                  value=""
                />
              </div>
            ) : (
              <div className="w-full flex items-center justify-center h-[190px]">
                {isFfmpedLoaded ? (
                  <p className="font-bold text-red-500 text-xs">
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
          />
        ))}

        {/* Use a Project */}
        {files.length > 0 && (
          <div className="flex flex-col gap-2 mb-2">
            <p className="text-sm text-text-paragraph">Use a Project</p>
            <Select value={selectedProject} onValueChange={handleProjectSelect}>
              <SelectTrigger className="w-[240px]">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projectOptions.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.title}
                  </SelectItem>
                ))}
                <SelectItem
                  value="new-project"
                  className="focus:border-[#EBEAE9] focus-visible:ring-0 focus-visible:border-2 mt-1 pt-1"
                >
                  Start a new project
                </SelectItem>
              </SelectContent>
            </Select>

            <CreateProjectModal
              isOpen={isCreateModalOpen}
              onClose={handleModalClose}
            />
          </div>
        )}

        {currentStatus.message && (
          <div className="mb-2 text-xs flex gap-1 my-2 text-placeholder-dark">
            <p className="flex items-center gap-1 h-[1.2rem]">
              <ClockIcon className="w-4 h-4" />
              <span>
                {minutes.toString().padStart(2, '0')}:
                {seconds.toString().padStart(2, '0')}
              </span>
              {' - '}
            </p>

            <span
              className={cn(
                'text-[.7rem]',
                !currentStatus?.success && 'text-red-500',
              )}
            >
              {currentStatus?.message}
            </span>
          </div>
        )}

        {!!error.length && (
          <BodyText level={5} className="!text-red-500 my-2 font-bold">
            {error}
          </BodyText>
        )}

        {!!files.length && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={
              (transcodingProgress > 0 || isTranscoding) &&
              currentStatus.success
            }
            className="w-full mt-2"
            type="submit"
            // loading={loading}
          >
            {buttonStatusFn()}
          </Button>
        )}

        {/* {!!files.length && errorOccured && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={!errorOccured}
            className="w-full mt-2"
            onClick={() => {
              if (currentError.timesRetried >= 3) {
                reset();
                pause();
                files?.map((item: IVid) => {
                  removeFile(item.id);

                  return true;
                });
              } else {
                retryProcess();
              }
            }}
            // loading={loading}
          >
            {currentError.timesRetried >= 3 ? 'Reupload' : 'Retry'}
          </Button>
        )} */}
        {/* {!!files.length && (
          <span className="mb-2 text-xxs flex items-center gap-1 my-2 text-text-paragraph">
            {seconds > 0 && (
              <>
                <ClockIcon /> {minutes.toString().padStart(2, '0')}:
                {seconds.toString().padStart(2, '0')}
                <span>
                  {' '}
                  - {errorOccured && 'Error: '}
                  {processLabel}
                </span>
              </>
            )}
          </span>
        )} */}
      </form>
      {/* {activeMode === 'none' && (
            <Flex variant="centered" className="gap-4 my-8">
              <div className="border-t flex-1 border-[#CBD5E1]" />
              <BodyText level={4}>OR</BodyText>
              <div className="border-t flex-1 border-[#CBD5E1]" />
            </Flex>
          )} */}
      {/* INSERT YT LINK */}
      {/* {activeMode !== 'upload' && (
            <FromLink
              setActiveMode={setActiveMode}
              isInHomeCard={isInHomeCard}
              multipleFiles={multipleFiles}
            />
          )} */}
    </div>
  );
};

export default UploadTranscoderCard;
