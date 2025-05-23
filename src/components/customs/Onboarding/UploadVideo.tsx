import { UploadCircle } from '@/assets/icons';
import Back from '@/assets/icons/Back';
import FromLink from '@/components/customs/Onboarding/FromLink';
import SampleVideoUploadCard from '@/components/customs/Onboarding/SampleVideoUploadCard';
import BodyText from '@/components/customs/Typography/BodyText';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import SelectedVideo from '@/components/customs/UploadVideo/SelectedVideo';
import { Flex } from '@/components/customs/Wrappers';
import Button from '@/components/ui/button';
import { CONFIG } from '@/config/config';
import { useUploadVideoFileService } from '@/dataServices/salina';
import useCreateVideoChatService from '@/dataServices/salina/createVideoChat';
import {
  CompleteUploadRequest,
  CreateProcessIDRequest,
  GetUploadLinksRequest,
  // ProcessVideoRequest,
  PromisedUploadRequest,
} from '@/dataServices/salina/uploadFilesRequest';
import { useVideoChunk } from '@/hooks/useChunkVideo';
import {
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
} from '@/lib/helpers/localforagehelper';
import {
  secondsToDuration,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { ILinkUpload, IVid } from '@/lib/typings/ILinkUpload';
import { IPart, IPushAudioToSieve } from '@/lib/typings/ISalina';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useAuthStore } from '@/zustand/stores/authStore';
import { IVideo } from '@/zustand/stores/videoStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { ClockIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import {
  DragEvent,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useStopwatch } from 'react-timer-hook';
// import { IPushAudioToSieve } from "@/lib/typings/ISalina";
// import UploadCard from "@/components/custom/UploadVideo/UploadCard";
// import { useUploadStore } from "@/zustand/stores/useUploadStore";

const defaultValue: ILinkUpload = {
  url: '',
  error: '',
  isOnLimit: '',
  validLinks: [],
  exist: false,
};

const UploadVideo = () => {
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);
  const [loaded, setLoaded] = useState(false);
  const [videoURL, setVideoURL] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [audioBase64, setAudioBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();
  const [videoBase64, setVideoBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();
  const [transcodedData, setTranscodedData] = useState<IVideo>({
    id: '',
    video_url: '',
    audio_url: '',
    file_name: 'input.mp3',
    source_file_type: 'video/mp4',
    created_at: '',
    video_base64: '',
    audio_base64: '',
    thumbnail: '',
    video_source: new File([], 'input.mp3'),
  });
  const [file, setFile] = useState<File>();
  const [isTranscoded, setIsTranscoded] = useState(false);
  const [chunckParts, setchunckParts] = useState<IPart[]>([]);
  const [totalChunkSize, settotalChunkSize] = useState<number>(0);

  const [processID, setprocessID] = useState<string>('');
  const [uploadID, setuploadID] = useState<string>('');
  const [fileuploadstatus, setfileuploadstatus] = useState({
    audio: false,
    video: false,
  });
  const [progress, setProgress] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const processIdFromPrams = searchParams.get('processId');
  const uploadIdFromPrams = searchParams.get('uploadId');
  const fileIdFromPrams = searchParams.get('fileId');
  const fromChat = searchParams.get('from');
  const rid = searchParams.get('rid');

  const [activeMode, setActiveMode] = useState<'none' | 'upload' | 'link'>(
    'none',
  );

  const reducer = (current: any, update: any) => ({
    ...current,
    ...update,
  });

  const [video, setVideo] = useReducer(reducer, defaultValue);

  const { user } = useAuthStore();
  const { handleChunkVideo } = useVideoChunk();
  const { getVideoLinks, pushAudioToSieve, abortUpload } =
    useUploadVideoFileService();
  const { mutateAsync: getVideoLinksMutation } = useMutation(getVideoLinks);

  const ffmpegRef = useRef(new FFmpeg());

  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/transcoder/app.worker.js'),
    [],
  );

  const { minutes, seconds, start, reset } = useStopwatch();

  // const { getNewToken } = useGetNewToken();

  const { theme } = useTheme();

  const handleVideoFileUpload = (uploadedFile: File): void => {
    const videoUrl = URL.createObjectURL(uploadedFile);
    const videoElement = document.createElement('video');
    videoElement.src = videoUrl;

    videoElement.onloadedmetadata = () => {
      const { duration } = videoElement;

      if (duration < 30) {
        setError(
          'Please ensure that the video duration is a minimum of 30 seconds or longer.',
        );
        return;
      }

      const newVid: UploadedFileProps = {
        title: uploadedFile.name,
        id: Math.random() * 999,
        blobLink: videoUrl,
        duration: secondsToDuration(duration),
        file: uploadedFile,
        type: 'video',
      };

      setFiles((prev) => [...prev, newVid]);
    };
  };

  const load = async () => {
    const ffmpeg = ffmpegRef.current;
    ffmpeg.on('log', ({ message }) => {
      console.log(message);
    });

    ffmpeg.on('progress', ({ progress: ffmpegProgress }) => {
      if (ffmpegProgress <= 1) {
        setProgress(Math.ceil(Math.abs(ffmpegProgress) * 100));
      }
    });

    await ffmpeg.load({
      coreURL: await toBlobURL('/transcoder/ffmpeg-core.js', 'text/javascript'),
      wasmURL: await toBlobURL(
        '/transcoder/ffmpeg-core.wasm',
        'application/wasm',
      ),
      workerURL: await toBlobURL(
        '/transcoder/ffmpeg-core.worker.js',
        'text/javascript',
      ),
    });
    setLoaded(true);
  };

  const handleUploadError = (uploadError: unknown) => {
    console.error('Upload error:', uploadError);
  };

  const handleApiError = (apiError: unknown) => {
    console.error('API error:', apiError);
  };

  const uploadChecker = (uploadedFile: File) => {
    if (files.length >= 1) {
      return;
    }

    const isAlreadyUploaded = files.some(
      (existingFile: IVid) => existingFile.title === uploadedFile.name,
    );

    if (isAlreadyUploaded) {
      setError('Duplicate files are not accepted.');
      return;
    }

    if (videoFileTypeChecker(uploadedFile.name)) {
      handleVideoFileUpload(uploadedFile);
      setError('');
    }
  };

  const dropHandler = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);
    filesFromDrop
      .slice(0, 1)
      .forEach((uploadedFile) => uploadChecker(uploadedFile));
  };

  const dragOver = (e: DragEvent<HTMLDivElement>, isOver: boolean) => {
    e.preventDefault();
    setDragging(isOver);
  };

  const changeEvent = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const filesFromInput = e.target.files;
    if (filesFromInput) {
      const arrayOfFiles = Array.from(filesFromInput);
      arrayOfFiles
        .slice(0, 1)
        ?.forEach((uploadedFile) => uploadChecker(uploadedFile));

      if (filesFromInput.length > 0) {
        const uploadedFile = filesFromInput[0];
        const blob = new Blob([uploadedFile], { type: uploadedFile.type });
        const url = URL.createObjectURL(blob);
        setVideoURL(url);
        setFile(uploadedFile);
      }
    }
  };

  const removeFile = useCallback(
    (id: number) => {
      const filtered = files.filter((videoFile: IVid) => videoFile.id !== id);
      setFiles(filtered);
      setError('');

      setProgress(0);
      ffmpegRef.current.terminate();
      setLoaded(false);
      setTimeout(() => {
        load();
        reset();
        setLoading(false);
      }, 1500);
    },
    [ffmpegRef, files, load, reset],
  );

  function blobToBase64(blob: any) {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  const uploadMp4Process = async (params: {
    process_id: string;
    videoBlob: Blob;
    decodedToken: string;
    file: File;
  }) => {
    try {
      const response = await GetUploadLinksRequest({
        process_id: params.process_id,
        chunk_size: 10 * 1024 * 1024,
        extension: 'mp4',
        file_size: params.videoBlob.size,
        access_token: params.decodedToken,
      });

      setuploadID(response.upload_id!);

      setSearchParams((prev) => {
        prev.append('uploadId', response.upload_id!);
        return prev;
      });

      handleChunkVideo(
        params.file,
        response.presigned_url,
        setchunckParts,
      ).then((value) => {
        console.log('Chunking upload response', value);
        settotalChunkSize(value);
        setfileuploadstatus((prev) => ({
          ...prev,
          video: true,
        }));
      });
    } catch (uploadError) {
      handleUploadError(uploadError);
    }
  };

  const uploadVideo = (process_id_param: string) => {
    if (file) {
      const decodedToken = user.token;
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      uploadMp4Process({
        process_id: process_id_param,
        videoBlob,
        decodedToken,
        file,
      });
    }
  };

  const handleAbortUpload = async () => {
    try {
      await abortUpload({
        process_id: processID || processIdFromPrams?.trim()!,
        upload_id: uploadID?.trim()! || uploadIdFromPrams?.trim()!,
      });
    } catch (abortError) {
      handleApiError(abortError);
    }
  };

  const uploadMp3Process = async (params: {
    process_id: string;
    audioBlob: Blob;
    decodedToken: string;
  }) => {
    try {
      const uploadResponse = await GetUploadLinksRequest({
        process_id: params.process_id,
        extension: 'mp3',
        file_size: params.audioBlob.size,
        access_token: params.decodedToken,
      });

      await PromisedUploadRequest(
        uploadResponse.presigned_url[0],
        params.audioBlob,
      ).then((uploadResult) => {
        console.log(uploadResult);
        setfileuploadstatus((prev) => ({
          ...prev,
          audio: true,
        }));
      });
    } catch (uploadError) {
      handleUploadError(uploadError);
    }
  };

  const transcode = async (process_id_param: string) => {
    // if (file && file.type === "audio/mp3") return
    const ffmpeg = ffmpegRef.current;
    await ffmpeg.writeFile('input.mp4', await fetchFile(videoURL));
    await ffmpeg.exec([
      '-i',
      'input.mp4',
      '-af',
      'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
      '-b:a',
      '64k',
      'output.mp3',
    ]);
    const fileData = await ffmpeg.readFile('output.mp3');
    const data = new Uint8Array(fileData as ArrayBuffer);
    const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
    const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

    if (videoRef.current) {
      // pause(); //stop stopwatch
      const audioURL = URL.createObjectURL(
        new Blob([data.buffer], { type: 'audio/mp3' }),
      );

      // const downloadLink = document.createElement("a");
      // downloadLink.href = audioURL;
      // downloadLink.download = "output.mp3";
      // document.body.appendChild(downloadLink);
      // downloadLink.click();
      // document.body.removeChild(downloadLink);

      setAudioBase64(audioBlob);
      setVideoBase64(videoBlob);

      const decodedToken = user.token;

      console.log({ title: videoRef.current.title });

      uploadMp3Process({
        process_id: process_id_param,
        audioBlob,
        decodedToken,
      });

      blobToBase64(audioBlob).then((_: any) => {
        // if (window.opener) {
        //   window.opener.postMessage(JSON.stringify({ audio: value }), "*");
        //   window.close();
        // } else {
        //   console.error("window.opener is null, using fallback");
        //   console.log({ value });
        //   // Implement a fallback mechanism, e.g., localStorage
        //   // localStorage.setItem("message", message);
        // }
      });

      // blobToBase64(audioBlob).then((value: any) => {
      //   console.log("Audio", value);
      // });

      // blobToBase64(videoBlob).then((value: any) => {
      //   console.log("VIDEO", value);
      // });

      // videoRef.current.src = audioURL;

      // video file reader instance
      // const videoReader = new FileReader();
      // videoReader.readAsDataURL(videoBlob);
      // videoReader.addEventListener("load", (e: ProgressEvent<FileReader>) => {
      //   setVideoBase64(e.target?.result);
      // });

      // audio file reader instance
      const audioReader = new FileReader();
      audioReader.readAsDataURL(audioBlob);
      audioReader.addEventListener('load', () => {});

      setTranscodedData({
        id: Math.floor(Math.random() * 100).toString(),
        video_url: videoURL,
        audio_url: audioURL,
        file_name: files[0].title || 'input.mp3',
        source_file_type: file?.type || 'video/mp4',
        created_at: new Date().toISOString(),
        video_source: new File([], 'input.mp3'),
        video_base64: '',
        audio_base64: '',
        thumbnail: '',
      });
    }
  };

  useEffect(() => {
    if (audioBase64) {
      setIsTranscoded(true);
    }
  }, [audioBase64]);

  const createProcessID = async () => {
    if (videoRef.current) {
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });
      const decodedToken = user.token;

      try {
        const response = await CreateProcessIDRequest({
          file_size: videoBlob.size,
          transcription_name: videoRef.current.title,
          duration_in_seconds: videoRef.current.duration,
          access_token: decodedToken,
        });

        const { process_id: processId } = response;
        setprocessID(processId);

        uploadVideo(processId);
        transcode(processId);
        setSearchParams((prev) => {
          prev.append('processId', processId);
          return prev;
        });
      } catch (apiError) {
        handleApiError(apiError);
      }
    }
  };

  const submitHandler = (e: any) => {
    e.preventDefault();
    console.log(e);
    // transcode video

    setLoading(true);
    createProcessID();
    start();
  };

  const fromRoute = (from: string) => {
    switch (from) {
      case 'chat':
        return 'Chat';
      case 'files':
        return 'My Files';
      case 'home':
        return 'Home';
      default:
        return '';
    }
  };

  useEffect(() => {
    if (!loaded) {
      load(); // load ffmpeg
    }

    return () => {
      ffmpegRef.current.terminate();
      setLoaded(false);
    };
  }, []);

  useEffect(() => {
    crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
    };
  }, []);

  const PushToSieveProcess = async (presigned_url: string) => {
    try {
      const createPayload = {
        transcription_id: processID,
        file_size: videoBase64 instanceof Blob ? videoBase64.size : 0,
        platform: 'unified' as const,
        file_name: files[0]?.title || 'input.mp4',
        file: {
          type: files[0]?.type || 'video',
          transcription_name: files[0]?.title || 'input.mp4',
        },
      };

      const { useCreateVideoChat } = useCreateVideoChatService();
      const createResponse = (await useCreateVideoChat(createPayload)) as {
        success: boolean;
        data?: {
          file_id: string;
        };
      };

      if (!createResponse?.success) {
        throw new Error('Failed to create video chat.');
      }

      if (!createResponse?.data?.file_id) {
        throw new Error('File ID is missing in the create response.');
      }

      const fileID = createResponse.data.file_id;

      const pushPayload: IPushAudioToSieve = {
        process_id: processID,
        transcriber: 'assemblyai',
        url: presigned_url,
        diarized: false,
        file_id: fileID,
      };

      const pushResponse = await pushAudioToSieve(pushPayload);

      if (!pushResponse?.success) {
        throw new Error('Failed to push audio to Sieve.');
      }

      if (videoBase64 && audioBase64) {
        const videoUrl = URL.createObjectURL(videoBase64 as Blob);
        const audioUrl = URL.createObjectURL(audioBase64 as Blob);

        await Promise.all([
          persistVideoDataIDB(processID, {
            id: processID,
            audio_url: audioUrl,
            file_name: files[0]?.title || 'input.mp4',
            source_file_type: files[0]?.type || 'video',
            created_at: '',
            thumbnail: '',
            video_url: videoUrl,
          }),
          persistVideoBase64IDB(processID, videoBase64),
          persistAudioBase64IDB(processID, audioBase64),
        ]);

        setTimeout(() => {
          if (CONFIG.SALINA_API_URL) {
            window.location.href = `${CONFIG.SALINA_API_URL}/${
              fromChat === 'chat'
                ? `chat?rid=${rid}&processId=${processID}`
                : `video/transcription?processId=${processID}`
            }`;
          }
        }, 2000);
      }
    } catch (pushError) {
      console.error('Error in PushToSieveProcess:', pushError);
    }
  };

  const GetFileURLProcess = () => {
    getVideoLinksMutation(
      {
        process_id: processID,
        file_type: 'mp4',
      } as any,
      {
        onSuccess: async (response: any) => {
          if (response?.data?.presigned_url?.converted) {
            await PushToSieveProcess(response.data.presigned_url.converted);
          }
        },
        onError: async (mutationError: unknown) => {
          handleApiError(mutationError);
        },
      },
    );
  };

  const CompleteUploadProcess = async () => {
    try {
      const response = await CompleteUploadRequest({
        access_token: user.token,
        upload_id: uploadID,
        process_id: processID,
        parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
      });

      if (response.success === true) {
        GetFileURLProcess();
      }
    } catch (completeError) {
      handleApiError(completeError);
    }
  };

  useEffect(() => {
    if (fileuploadstatus.audio && fileuploadstatus.video) {
      if (processID?.trim() !== '' && uploadID?.trim() !== '') {
        if (totalChunkSize === chunckParts.length) {
          setTimeout(() => {
            CompleteUploadProcess();
          }, 3000);
        }
      }
    } else if (files.length > 0) {
      const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
        event.preventDefault();
        await handleAbortUpload();
      };

      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
    return undefined;
  }, [fileuploadstatus, processID, uploadID, chunckParts, totalChunkSize]);

  // Fix error variable shadowing in useEffect
  useEffect(() => {
    const handleUploadErrorEffect = (uploadErrorValue: unknown) => {
      handleUploadError(uploadErrorValue);
    };

    if (error) {
      handleUploadErrorEffect(error);
    }
  }, [error]);

  // Fix error variable shadowing in other useEffect hooks
  useEffect(() => {
    const handleErrorEffect = (errorValue: unknown) => {
      handleApiError(errorValue);
    };

    if (error) {
      handleErrorEffect(error);
    }
  }, [error]);

  // If you want to set it to state after some operation

  return (
    <div className="flex flex-col items-start w-full h-full min-w-0 gap-8 px-4 py-4 pb-6 sm:px-6 xs:px-10">
      {fromChat && (
        <Button
          variant="ghost"
          icon={
            <Back className="w-4 h-4 text-text-paragraph hover:text-text-paragraph" />
          }
          className="h-8 px-2 py-1 -ml-2 sm:-ml-4 text-text-paragraph text-md hover:text-text-paragraph hover:bg-hover-main"
          childClass="gap-5"
          onClick={() => {
            if (CONFIG.SALINA_API_URL) {
              if (fromChat === 'home') {
                window.location.href = `${CONFIG.SALINA_API_URL}/home`;
              }

              if (fromChat === 'files') {
                window.location.href = `${CONFIG.SALINA_API_URL}/files`;
              }

              if (fromChat === 'chat') {
                window.location.href = `${CONFIG.SALINA_API_URL}/chat?rid=${rid}`;
              }
            }
          }}
        >
          Back to {fromRoute(fromChat)}
        </Button>
      )}

      <div className="flex items-center justify-center w-full h-full min-w-0 gap-8 px-4 py-4 pb-6 sm:px-6 xs:px-10">
        {videoURL !== '' && (
          <video
            ref={videoRef}
            controls
            src={videoURL}
            height={0}
            width={0}
            className="opacity-0"
            title={file?.name || 'input.mp4'}
          >
            <track kind="captions" src="" label="English" />
          </video>
        )}
        <div className="w-full max-w-none md:max-w-[700px] h-auto border border-solid border-stroke-card bg-card-main rounded-lg flex flex-col items-center justify-center p-6">
          <div className="text-center">
            <Heading
              level={3}
              className="mb-2 font-bold text-center text-text-paragraph"
            >
              Upload Video
            </Heading>
            <SubHeading
              level={3}
              className="mb-2 font-medium text-center text-text-paragraph"
            >
              We support most languages and video formats
            </SubHeading>

            <br />

            <div className="mt-3 space-y-[.1rem]">
              <p
                className={cn(
                  'text-[.77rem] text-[#697586CC] font-normal',
                  theme !== 'light' && 'text-placeholder-main',
                )}
              >
                Please note that you can only upload 1 file at this time.
              </p>
            </div>

            <br />
          </div>

          {video.validLinks.length === 0 && (
            <form className="" onSubmit={submitHandler}>
              {files.length === 0 && (
                <label htmlFor="transcoder-input-file-upload">
                  {loaded ? (
                    <div
                      id="transcoder-input-file-upload"
                      className={cn(
                        'flex flex-col items-center justify-center gap-3 w-full mb-2 cursor-pointer rounded-lg border border-dashed px-4 py-6 transition-colors hover:border-primary-500 border-gray-500 group',
                        dragging && 'border-primary-500',
                        !loaded && 'opacity-[0.5]',
                      )}
                      onDragOver={(e) => dragOver(e, true)}
                      onDragLeave={(e) => dragOver(e, false)}
                      onDrop={dropHandler}
                    >
                      <UploadCircle
                        className={cn(
                          'text-[#141B34]',
                          theme !== 'light' && 'text-icon-main',
                        )}
                      />

                      <div className=" flex flex-col min-[365px]:flex-row items-center gap-1 font-medium text-text-paragraph text-base">
                        <span className="underline underline-offset-4">
                          Click to upload
                        </span>
                        <span>or Drop files here</span>
                      </div>

                      <p
                        className={cn(
                          'text-sm uppercase text-[#697586CC] w-[80%] break-words text-center',
                          theme !== 'light' && 'text-placeholder-main',
                        )}
                      >
                        AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV,
                        WAV, WEBM, WMV
                      </p>

                      <input
                        id="transcoder-input-file-upload"
                        disabled={!loaded}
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
                        <Loader2 size={35} className="text-text-paragraph" />
                      </motion.div>
                    </div>
                  )}
                </label>
              )}

              {files.length === 0 && video.validLinks.length === 0 && (
                <Flex variant="centered" className="hidden gap-4 my-8">
                  <div className="border-t flex-1 border-[#CBD5E1]" />
                  <BodyText level={4}>OR</BodyText>
                  <div className="border-t flex-1 border-[#CBD5E1]" />
                </Flex>
              )}

              {files?.map((videoFile: IVid) => (
                <SelectedVideo
                  key={`video-${videoFile.id}`}
                  vidInfo={videoFile}
                  remove={removeFile}
                  progress={progress}
                />
              ))}

              {!!error.length && (
                <BodyText level={5} className="my-2 font-bold text-red-500">
                  {error}
                </BodyText>
              )}

              {!!files.length && (
                <Button
                  autoFocus
                  id="video-upload-btn-video-file"
                  disabled={
                    // (!!error.length &&
                    //   error === modalLang.uploadVideo.err.upload.exist) ||
                    loading || progress > 0
                  }
                  className="w-full mt-2"
                  type="submit"
                  // loading={loading}
                >
                  {progress > 0 ? 'Please wait...' : 'Upload'}
                </Button>
              )}
              {!!files.length && (
                <span className="flex items-center gap-1 my-2 mb-2 text-xxs text-text-paragraph">
                  {seconds > 0 && (
                    <>
                      <ClockIcon /> {minutes.toString().padStart(2, '0')}:
                      {seconds.toString().padStart(2, '0')}
                    </>
                  )}
                </span>
              )}
            </form>
          )}

          <div className="w-full  flex-col max-w-[570px] hidden">
            {files.length === 0 && (
              <FromLink
                setActiveMode={setActiveMode}
                isInHomeCard={false}
                multipleFiles={false}
                video={video}
                setVideo={setVideo}
                start={start}
              />
            )}
            {video.validLinks.length !== 0 && (
              <span className="flex items-center gap-1 my-2 mb-2 text-xxs">
                {seconds > 0 && (
                  <>
                    <ClockIcon /> {minutes.toString().padStart(2, '0')}:
                    {seconds.toString().padStart(2, '0')}
                  </>
                )}
              </span>
            )}
          </div>

          {/* {uploadToApp.UploadedFiles &&
          uploadToApp.UploadedFiles.length !== 0 &&
          uploadToApp.UploadedFiles.map((item) => {
            return (
              <UploadCard
                callBackFunc={() => {}}
                key={item.title}
                upload={item}
                uploadFrom="homeBlock"
              />
            );
          })} */}
        </div>
        {!user?.salina_walkthrough && (
          <div className="w-full max-w-none md:max-w-[470px] border border-solid border-stroke-card bg-card-main rounded-lg p-4">
            <SampleVideoUploadCard />
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadVideo;
