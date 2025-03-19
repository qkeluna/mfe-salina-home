/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable array-callback-return */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { modalLang } from '@/lib/lang/modalLang';
import { useTheme } from '@/providers/ThemeProvider';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import UploadCircle from '@/assets/icons/UploadCircle';
import { Button } from '@/components/ui';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { useVideoChunk } from '@/hooks/useChunkVideo';
import blobToBase64 from '@/lib/helpers/blobToBase64';
import {
  getFileUploadManifest,
  persistAudioBase64IDB,
  persistFileUploadManifest,
  persistVideoBase64IDB,
  persistVideoDataIDB,
  removeFileUploadManifest,
} from '@/lib/helpers/localforagehelper';
import {
  secondsToDuration,
  uploadFileTypeChecker,
  videoFileTypeChecker,
} from '@/lib/helpers/stringHelpers';
import { IVid } from '@/lib/typings/ILinkUpload';
import { IPart } from '@/lib/typings/ISalina';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn, getFileExtension } from '@/lib/utils';
import { IVideo } from '@/schema/video';
import { useAuthStore } from '@/zustand/stores/authStore';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { ClockIcon } from '@radix-ui/react-icons';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import { LuLoader2 } from 'react-icons/lu';
import { useMutation } from 'react-query';
import { useSearchParams } from 'react-router-dom';
import { useStopwatch } from 'react-timer-hook';
import {
  IFileUploadManifest,
  IFileUploadManifestChunk,
} from '@/zustand/stores/videoStore';
import axios from 'axios';
import BodyText from '../Typography/BodyText';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import SelectedVideo from '../UploadVideo/SelectedVideo';

// Define component props
interface Props {
  fromChat?: boolean;
  callBackFunc?: () => void;
}

interface ICurrentError {
  timesRetried: number;
  currentProcess: string;
}

// interface IErrorList {
//   process: string;
//   prereq_process: string;
// }

interface IChunkItem {
  index: number;
  chunk: Blob;
  isUploaded: boolean;
  uploadURL: string | null;
}

const ResumableUploadCardModal = ({ fromChat, callBackFunc }: Props) => {
  // Refs for video element and FFmpeg instance
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ffmpegRef = useRef(new FFmpeg());

  // State hooks for managing component state
  const [searchParams, __] = useSearchParams();
  const uploadId = searchParams.get('uploadId');
  const processId = searchParams.get('processId');

  const [processLabel, setprocessLabel] = useState<string>('Ready');
  const [errorOccured, seterrorOccured] = useState<boolean>(false);
  const [currentError, setcurrentError] = useState<ICurrentError>({
    timesRetried: 0,
    currentProcess: '',
  });

  // Added block for resumable upload
  const [isProcessStarted, setisProcessStarted] = useState<boolean>(false);
  const [processIdState, setprocessIdState] = useState<string>('');
  const [fileIdState, setfileIdState] = useState<string>('');
  const [roomIdState, setroomIdState] = useState<string>('');
  const [uploadIdState, setuploadIdState] = useState<string>('');
  const [isTranscoded, setisTranscoded] = useState<boolean>(false);
  const [presigned_url, setpresigned_url] = useState<string[]>([]);
  const [_, setchunks] = useState<IChunkItem[]>([]);
  // const [errorList, seterrorList] = useState<IErrorList[]>([]);
  const [audioBase64, setAudioBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();
  const [audioBlobCache, setaudioBlobCache] = useState<Uint8Array | null>(null);
  const [videoBase64, setVideoBase64] = useState<
    string | ArrayBuffer | Blob | null
  >();

  const [isCanceled, setisCanceled] = useState<boolean>(false);
  const cancelSource = useMemo(
    () => axios.CancelToken.source(),
    [isProcessStarted],
  );
  // end of - Added block for resumable upload

  //   const [audioBlobCache, setaudioBlobCache] = useState<Uint8Array | null>(null);

  const [file, setFile] = useState<File>();
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [ffmpegError, setFfmpegError] = useState(false);
  const [videoURL, setVideoURL] = useState('');
  const [dragging, setDragging] = useState<boolean>(false);
  const [chunckParts, setchunckParts] = useState<IPart[]>([]);
  const [totalChunkSize, settotalChunkSize] = useState<number>(0);
  const [fileuploadstatus, setfileuploadstatus] = useState({
    audio: false,
    video: false,
  });
  //   const [audioBase64, setAudioBase64] = useState<
  //     string | ArrayBuffer | Blob | null
  //   >();
  //   const [videoBase64, setVideoBase64] = useState<
  //     string | ArrayBuffer | Blob | null
  //   >();
  const [uploadManifest, setuploadManifest] = useState<IFileUploadManifest>({
    id: null,
    filename: null,
    process_id: null,
    upload_id: null,
    file_id: null,
    isTranscoded: false,
    chunks: [],
    video: null,
    audio: {
      uploadURL: null,
      blob: null,
      isUploaded: false,
    },
  });

  const [, setTranscodedData] = useState<IVideo>({
    id: '',
    video_url: '',
    audio_url: '',
    file_name: 'input.mp3',
    source_file_type: 'video/mp4',
    created_at: '',
    video_base64: '',
    audio_base64: '',
    thumbnail: '',
  });
  const [uploadProgressState, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [loaded, setLoaded] = useState(false);

  const { minutes, seconds, start, reset, pause } = useStopwatch();
  const { theme } = useTheme();
  const { closeModal } = useMainStore(['closeModal']);

  // Custom hooks for video chunking and uploading
  const { handleChunkVideo } = useVideoChunk();
  const {
    createProcessId,
    getUploadLinks,
    abortUpload,
    completeUploadRequest,
    promisedUploadRequest,
    getVideoLinksDao,
    uploadVideoFileMutaion,
  } = useUploadVideo();

  console.log('Resumable Upload Modal');

  const { user } = useAuthStore();

  // Worker for cross-origin isolation checking
  const crossOriginIsolationCheckerWorker = useMemo(
    () => new Worker('/home/app.worker.js'),
    [],
  );

  // Mutation hook for getting video links
  const { mutateAsync: getVideoLinksMutation } = useMutation(getVideoLinksDao);

  const { mutateAsync: uploadVideoFileMutation } = uploadVideoFileMutaion();

  const setprocessLabelTrigger = (label: string, error: boolean) => {
    setprocessLabel(label);

    if (label !== currentError.currentProcess) {
      setcurrentError({ timesRetried: 0, currentProcess: label });
    } else {
      setcurrentError((prev) => ({
        ...prev,
        timesRetried: prev.timesRetried + 1,
      }));
    }

    if (error) {
      pause();
      seterrorOccured(true);
      return;
    }

    seterrorOccured(false);
  };

  // Function to load FFmpeg
  const [transcodingProgress, settranscodingProgress] = useState<number>(0);

  const load = async (retryCount = 0) => {
    const MAX_RETRIES = 3;
    // const baseURL = "https://unpkg.com/@ffmpeg/core-mt@0.12.6/dist/esm";
    const ffmpeg = ffmpegRef.current;

    ffmpeg.on('log', ({ message }) => {
      console.log(message);
      const errorParameters = ['Please consider specifying a lower framerate'];

      if (errorParameters.includes(message)) {
        setisProcessStarted(false);
        setcurrentError({
          timesRetried: 3,
          currentProcess: message,
        });
      }
    });

    ffmpeg.on('progress', ({ progress }) => {
      if (progress <= 1) {
        settranscodingProgress(Math.ceil(Math.abs(progress) * 100));
      }
    });

    // toBlobURL is used to bypass CORS issue, urls with the same
    // domain can be used directly.
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`/home/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`/home/ffmpeg-core.wasm`, 'application/wasm'),
        workerURL: await toBlobURL(
          `/home/ffmpeg-core.worker.js`,
          'text/javascript',
        ),
      });

      setLoaded(true);
    } catch (error) {
      console.log('FFmpeg load error:', error);

      if (retryCount < MAX_RETRIES) {
        load(retryCount + 1);
      } else {
        setFfmpegError(true);

        setTimeout(() => {
          closeModal();
        }, 3000);
      }
    }
  };

  const setUploadVideo = ({ file }: { file: File }) => {
    const slicedfile = file;
    const blob = new Blob([slicedfile], { type: slicedfile.type });
    const url = URL.createObjectURL(blob);
    setVideoURL(url);
    setFile(slicedfile);
    setuploadManifest((prev) => ({
      ...prev,
      video: blob,
    }));
  };

  // Function to handle video file upload
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const handleVideoFileUpload = (file: any) => {
    reset();
    pause();
    // if (!videoFileTypeChecker(file.name)) {
    //   setError(modalLang.uploadVideo.err.upload.fileType);
    //   return;
    // }

    // const isAlreadyUploaded = files.filter(
    //   (uploaded: IVid) => uploaded.title === file.name,
    // ).length;

    // if (isAlreadyUploaded)
    //   return setError(modalLang.uploadVideo.err.upload.exist);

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

      //   if (isInMyFiles || isInHomeCard) {
      //     newVid.to_be_summarized = true;
      //   }

      // setFiles([newVid]);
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
      setError('');
    }
  };

  // Function to handle file drop
  const dropHandler = (e: any) => {
    e.preventDefault();
    const filesFromDrop = Array.from(e.dataTransfer.files);
    // filesFromDrop.map((file: any) => handleVideoFileUpload(file));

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

    // if (e.target.files && e.target.files.length > 0) {
    //   const slicedfile = e.target.files[0];
    //   const blob = new Blob([slicedfile], { type: slicedfile.type });
    //   const url = URL.createObjectURL(blob);
    //   setVideoURL(url);
    //   setFile(slicedfile);
    // }
  };

  const handleChunkProcess = (
    params: {
      process_id: string;
      videoBlob: any;
      file: any;
    },
    response: any,
  ) => {
    handleChunkVideo(
      params.file,
      response.presigned_url,
      setchunckParts,
      setuploadManifest,
      cancelSource,
      isCanceled,
      setisCanceled,
    )
      .then((value) => {
        setprocessLabelTrigger('Transcoding and uploading video', false);
        console.log('Chunking upload response', value);
        settotalChunkSize(value);
        setfileuploadstatus((prev) => ({
          ...prev,
          video: true,
        }));
      })
      .catch(() => {
        setprocessLabelTrigger('Transcoding and uploading video', true);
      });
  };

  // Function to upload MP4 process
  // const uploadMp4Process = async (params: {
  //   process_id: string;
  //   videoBlob: any;
  //   file: any;
  // }) => {
  //   try {
  //     const maxChunkSize = 10 * 1024 * 1024; // 10MB
  //     const divisor = 10; // Adjust this divisor as needed
  //     const minChunkSize = 1 * 1024 * 1024;

  //     const CHUNK_SIZE = Math.min(
  //       maxChunkSize,
  //       Math.max(minChunkSize, Math.ceil(params.videoBlob.size / divisor)),
  //     ); // was fixed to 10MB (10 * 1024 * 1024) chunks

  //     // console.log('Request', CHUNK_SIZE);
  //     await getUploadLinks({
  //       process_id: params.process_id,
  //       chunk_size: CHUNK_SIZE,
  //       // extension: 'mp4',
  //       extension: getFileExtension(params.file.name),
  //       file_size: params.videoBlob.size,
  //     })
  //       .then((response) => {
  //         setprocessLabelTrigger('Verifying uploads', false);

  //         if (response.upload_id !== null) {
  //           setSearchParams(
  //             (prev) => {
  //               prev.set('uploadId', response.upload_id!);
  //               return prev;
  //             },
  //             { replace: true },
  //           );
  //         }

  //         handleChunkProcess(params, response);
  //       })
  //       .catch(() => {
  //         setprocessLabelTrigger('Verifying uploads', true);
  //       });
  //   } catch (errors) {
  //     setprocessLabelTrigger('Verifying uploads', true);
  //     console.log(errors);
  //   }
  // };

  // Function to upload video
  // const uploadVideo = (process_id_param: string) => {
  //   if (file) {
  //     setprocessLabelTrigger('Preparing upload links', false);
  //     const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

  //     uploadMp4Process({
  //       process_id: process_id_param,
  //       file,
  //       videoBlob,
  //     }).catch(() => {
  //       setprocessLabelTrigger('Preparing upload links', true);
  //     });
  //   }
  // };

  // Function to upload MP3 process
  // const uploadMp3Process = async (params: {
  //   process_id: string;
  //   audioBlob: any;
  //   decodedToken: string;
  //   fileName: string;
  // }) => {
  //   try {
  //     setprocessLabelTrigger('Uploading audio', false);
  //     await getUploadLinks({
  //       process_id: params.process_id,
  //       extension: 'mp3',
  //       // extension: getFileExtension(params.fileName),
  //       file_size: params.audioBlob.size,
  //     })
  //       .then((response) => {
  //         promisedUploadRequest(response.presigned_url[0], params.audioBlob)
  //           .then((res) => {
  //             console.log(res);
  //             setfileuploadstatus((prev) => ({
  //               ...prev,
  //               audio: true,
  //             }));
  //           })
  //           .catch(() => {
  //             setprocessLabelTrigger('Uploading audio', true);
  //           });
  //       })
  //       .catch(() => {
  //         setprocessLabelTrigger('Uploading audio', true);
  //       });
  //   } catch (err) {
  //     console.log(err);
  //   }
  // };

  // Function to transcode video to MP3
  // const transcode = async (process_id_param: string) => {
  //   if (audioBlobCache) {
  //     const data = audioBlobCache;
  //     const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
  //     const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

  //     if (videoRef.current) {
  //       // pause(); //stop stopwatch
  //       const audioURL = URL.createObjectURL(
  //         new Blob([data.buffer], { type: 'audio/mp3' }),
  //       );

  //       setAudioBase64(audioBlob);
  //       setVideoBase64(videoBlob);

  //       const decodedToken = user.token;

  //       uploadMp3Process({
  //         process_id: process_id_param,
  //         audioBlob,
  //         decodedToken,
  //         fileName: videoRef.current.title,
  //       });

  //       // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //       blobToBase64(audioBlob).then((value: any) => {
  //         console.log(value);
  //       });

  //       // audio file reader instance
  //       const audioReader = new FileReader();
  //       audioReader.readAsDataURL(audioBlob);
  //       audioReader.addEventListener('load', () => {});

  //       setTranscodedData({
  //         id: Math.floor(Math.random() * 100).toString(),
  //         video_url: videoURL,
  //         audio_url: audioURL,
  //         file_name: files[0].title || 'input.mp3',
  //         source_file_type: file?.type || 'video/mp4',
  //         created_at: new Date().toISOString(),
  //       });
  //     }
  //   } else {
  //     // if (file && file.type === "audio/mp3") return
  //     setprocessLabelTrigger('Transcoding and uploading video', false);
  //     const ffmpeg = ffmpegRef.current;
  //     await ffmpeg.writeFile('input.mp4', await fetchFile(videoURL));
  //     await ffmpeg.exec([
  //       '-i',
  //       'input.mp4',
  //       '-af',
  //       'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
  //       '-b:a',
  //       '64k',
  //       'output.mp3',
  //     ]);
  //     const fileData = await ffmpeg.readFile('output.mp3');
  //     console.log('fileData', fileData);
  //     const data = new Uint8Array(fileData as ArrayBuffer);
  //     const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
  //     const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

  //     setaudioBlobCache(data);

  //     if (videoRef.current) {
  //       // pause(); //stop stopwatch
  //       const audioURL = URL.createObjectURL(
  //         new Blob([data.buffer], { type: 'audio/mp3' }),
  //       );

  //       setAudioBase64(audioBlob);
  //       setVideoBase64(videoBlob);

  //       const decodedToken = user.token;

  //       uploadMp3Process({
  //         process_id: process_id_param,
  //         audioBlob,
  //         decodedToken,
  //         fileName: videoRef.current.title,
  //       });

  //       // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //       blobToBase64(audioBlob).then((value: any) => {
  //         console.log(value);
  //       });

  //       // audio file reader instance
  //       const audioReader = new FileReader();
  //       audioReader.readAsDataURL(audioBlob);
  //       audioReader.addEventListener('load', () => {});

  //       setTranscodedData({
  //         id: Math.floor(Math.random() * 100).toString(),
  //         video_url: videoURL,
  //         audio_url: audioURL,
  //         file_name: files[0].title || 'input.mp3',
  //         source_file_type: file?.type || 'video/mp4',
  //         created_at: new Date().toISOString(),
  //       });
  //     }
  //   }
  // };

  // Function to create a process ID
  // const createProcessID = async () => {
  //   if (videoRef.current) {
  //     setprocessLabelTrigger('Initializing process', false);
  //     const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

  //     try {
  //       await createProcessId({
  //         file_size: videoBlob.size,
  //         transcription_name: videoRef.current.title,
  //         duration_in_seconds: videoRef.current.duration,
  //       })
  //         .then((response) => {
  //           const { process_id } = response;
  //           // Video block
  //           uploadVideo(process_id);
  //           // Audio block
  //           transcode(process_id);
  //           setSearchParams(
  //             (prev) => {
  //               prev.set('processId', process_id);
  //               return prev;
  //             },
  //             { replace: true },
  //           );
  //         })
  //         .catch(() => {
  //           setprocessLabelTrigger('Initializing process', true);
  //         });
  //     } catch (err) {
  //       setprocessLabelTrigger('Initializing process', true);
  //       console.log(err);
  //     }
  //   }
  // };

  // Added block for resumable upload
  const [chunkUploadProgress, setchunkUploadProgress] = useState<number>(0);

  const uploadProgress: number = useMemo(() => {
    // const maxTranscodingContribution = 30;
    const maxChunkUploadContribution = 50; // Maximum contribution of chunk upload
    // const scaledTranscodingProgress =
    //   (transcodingProgress / 100) * maxTranscodingContribution;
    const scaledChunkUploadProgress = Math.min(
      (chunkUploadProgress / 100) * maxChunkUploadContribution,
      maxChunkUploadContribution,
    ); // Ensure max contribution is 20

    return Math.ceil(
      Math.min(
        uploadProgressState +
          // scaledTranscodingProgress +
          scaledChunkUploadProgress,
        100,
      ),
    );
  }, [uploadProgressState, transcodingProgress, chunkUploadProgress]);

  useEffect(() => {
    if (processIdState.trim() !== '') {
      persistFileUploadManifest(processIdState, {
        ...uploadManifest,
        id: user._id,
        filename:
          files[0].type === 'video'
            ? files[0].file?.name || uploadManifest.process_id
            : uploadManifest.process_id,
      });

      if (uploadManifest.chunks.length > 0) {
        const chunksUploaded = uploadManifest.chunks.filter(
          (chunk) => chunk.isUploaded,
        ).length;
        const chunkProgress =
          (chunksUploaded / uploadManifest.chunks.length) * 100;
        setchunkUploadProgress(Math.ceil(Math.min(chunkProgress, 100)));
      }

      if (uploadManifest.audio?.isUploaded) {
        setUploadProgress((prevProgress) => prevProgress + 20);
      }
    }
  }, [uploadManifest, processIdState, user, files]);

  const [isProcessIdtriggered, setisProcessIdtriggered] = useState(false);
  const createProcessID_Resumable = async () => {
    if (videoRef.current) {
      setprocessLabelTrigger('Initializing process', false);
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      try {
        await createProcessId({
          file_size: videoBlob.size,
          transcription_name: videoRef.current.title,
          duration_in_seconds: videoRef.current.duration,
        })
          .then((response) => {
            const { process_id } = response;
            setprocessIdState(process_id);
            setuploadManifest((prev) => ({ ...prev, process_id }));
            setisProcessIdtriggered(true);
            const apiCallProgress = Math.ceil(100 * (10 / 100));
            setUploadProgress((prevProgress) => prevProgress + apiCallProgress);
            // Video block
            // uploadVideo(process_id);
            // Audio block
            // transcode(process_id);
            // setSearchParams(
            //   (prev) => {
            //     prev.set('processId', process_id);
            //     return prev;
            //   },
            //   { replace: true },
            // );
          })
          .catch(() => {
            setisProcessIdtriggered(false);
            setprocessLabelTrigger('Initializing process', true);
          });
      } catch (err) {
        setisProcessIdtriggered(false);
        setprocessLabelTrigger('Initializing process', true);
        console.log(err);
      }
    }
  };

  useEffect(
    function processIDListener() {
      if (
        processIdState.trim() === '' &&
        isProcessStarted &&
        !isProcessIdtriggered
      ) {
        createProcessID_Resumable();
      }
    },
    [isProcessStarted, processIdState, isProcessIdtriggered, uploadProgress],
  );

  const [uploadIDListenerTriggered, setuploadIDListenerTriggered] =
    useState<boolean>(false);
  const uploadMp4Process_Resumable = async (params: {
    process_id: string;
    videoBlob: any;
    file: any;
  }) => {
    try {
      const maxChunkSize = 10 * 1024 * 1024; // 10MB
      const divisor = 10; // Adjust this divisor as needed
      const minChunkSize = 5 * 1024 * 1024;

      const CHUNK_SIZE = Math.min(
        maxChunkSize,
        Math.max(minChunkSize, Math.ceil(params.videoBlob.size / divisor)),
      ); // was fixed to 10MB (10 * 1024 * 1024) chunks
      setuploadIDListenerTriggered(true);

      // console.log('Request', CHUNK_SIZE);
      await getUploadLinks({
        process_id: params.process_id,
        chunk_size: CHUNK_SIZE,
        // extension: 'mp4',
        extension: getFileExtension(params.file.name),
        file_size: params.videoBlob.size,
      })
        .then((response) => {
          setprocessLabelTrigger('Verifying uploads', false);

          if (response.upload_id !== null) {
            setuploadIdState(response.upload_id);
            setpresigned_url(response.presigned_url);
            setuploadManifest((prev) => ({
              ...prev,
              upload_id: response.upload_id,
            }));
            const apiCallProgress = Math.ceil(100 * (10 / 100));
            setUploadProgress((prevProgress) => prevProgress + apiCallProgress);
            // setSearchParams(
            //   (prev) => {
            //     prev.set('uploadId', response.upload_id!);
            //     return prev;
            //   },
            //   { replace: true },
            // );
          }

          handleChunkProcess(params, response);
        })
        .catch(() => {
          setuploadIDListenerTriggered(false);
          setprocessLabelTrigger('Verifying uploads', true);
        });
    } catch (errors) {
      setuploadIDListenerTriggered(false);
      setprocessLabelTrigger('Verifying uploads', true);
      console.log(errors);
    }
  };

  useEffect(
    function uploadIDListener() {
      if (
        uploadIdState.trim() === '' &&
        processIdState.trim() !== '' &&
        isProcessStarted &&
        !uploadIDListenerTriggered &&
        !isCanceled
      ) {
        if (file) {
          setprocessLabelTrigger('Preparing upload links', false);
          const videoBlob = new Blob([file!], {
            type: file?.type || 'video/mp4',
          });

          uploadMp4Process_Resumable({
            process_id: processIdState,
            file,
            videoBlob,
          }).catch(() => {
            setprocessLabelTrigger('Preparing upload links', true);
          });
        }
      } else if (
        isProcessStarted &&
        isCanceled &&
        !uploadIDListenerTriggered &&
        processIdState.trim() !== ''
      ) {
        getFileUploadManifest(processIdState).then(
          (manifest: IFileUploadManifest) => {
            manifest.chunks.map((chunk: IFileUploadManifestChunk) => {
              const new_i = chunk.index;
              if (!chunk.isUploaded) {
                promisedUploadRequest(
                  chunk.uploadURL ?? '',
                  chunk.blob,
                  cancelSource,
                )
                  .then((etag_value: any) => {
                    if (setuploadManifest) {
                      setuploadManifest((prev) => ({
                        ...prev,
                        chunks: [
                          ...prev.chunks.filter((flt) => flt.index !== new_i),
                          {
                            ...prev.chunks.filter(
                              (flt) => flt.index === new_i,
                            )[0],
                            isUploaded: true,
                            ETag: etag_value,
                          },
                        ],
                      }));
                    }
                  })
                  .catch((err) => {
                    if (err.message.includes('canceled') && setisCanceled) {
                      setisCanceled(true);
                    }
                  });
              }
            });
          },
        );
      }
    },
    [
      isCanceled,
      isProcessStarted,
      uploadIdState,
      processIdState,
      file,
      uploadIDListenerTriggered,
    ],
  );

  const [uploadMp3ListenerTriggered, setuploadMp3ListenerTriggered] =
    useState<boolean>(false);
  const uploadMp3Process_Resumable = async (params: {
    process_id: string;
    audioBlob: any;
    decodedToken: string;
    fileName: string;
  }) => {
    try {
      setuploadMp3ListenerTriggered(true);
      setprocessLabelTrigger('Uploading audio', false);
      await getUploadLinks({
        process_id: params.process_id,
        extension: 'mp3',
        // extension: getFileExtension(params.fileName),
        file_size: params.audioBlob.size,
      })
        .then((response) => {
          setuploadManifest((prev) => ({
            ...prev,
            audio: {
              blob: params.audioBlob,
              uploadURL: response.presigned_url[0],
              isUploaded: false,
            },
          }));
          promisedUploadRequest(
            response.presigned_url[0],
            params.audioBlob,
            cancelSource,
          )
            .then((res) => {
              setuploadManifest((prev) => ({
                ...prev,
                audio: {
                  blob: params.audioBlob,
                  uploadURL: response.presigned_url[0],
                  isUploaded: true,
                },
              }));
              console.log(res);
              setfileuploadstatus((prev) => ({
                ...prev,
                audio: true,
              }));
            })
            .catch((err) => {
              if (err.message.includes('canceled') && setisCanceled) {
                setprocessLabelTrigger('Uploading audio', false);
                setisCanceled(true);
              } else {
                setprocessLabelTrigger('Uploading audio', true);
              }
            });
        })
        .catch(() => {
          setuploadMp3ListenerTriggered(false);
          setprocessLabelTrigger('Uploading audio', true);
        });
    } catch (err) {
      setuploadMp3ListenerTriggered(false);
      console.log(err);
    }
  };

  useEffect(
    function uploadMp3Listener() {
      if (
        processIdState.trim() !== '' &&
        isProcessStarted &&
        audioBase64 &&
        user.token &&
        !uploadMp3ListenerTriggered
      ) {
        uploadMp3Process_Resumable({
          process_id: processIdState,
          audioBlob: audioBase64,
          decodedToken: user.token,
          fileName: videoRef.current?.title ?? '',
        });
      } else if (
        isProcessStarted &&
        isCanceled &&
        !uploadMp3ListenerTriggered &&
        processIdState.trim() !== ''
      ) {
        getFileUploadManifest(processIdState).then(
          (manifest: IFileUploadManifest) => {
            if (manifest.audio?.blob && !manifest.audio.isUploaded) {
              promisedUploadRequest(
                manifest.audio.uploadURL || '',
                manifest.audio.blob,
                cancelSource,
              )
                .then((res) => {
                  setuploadManifest((prev) => ({
                    ...prev,
                    audio: {
                      blob: manifest.audio!.blob,
                      uploadURL: manifest.audio!.uploadURL,
                      isUploaded: true,
                    },
                  }));
                  console.log(res);
                  setfileuploadstatus((prev) => ({
                    ...prev,
                    audio: true,
                  }));
                })
                .catch((err) => {
                  if (err.message.includes('canceled') && setisCanceled) {
                    setprocessLabelTrigger('Uploading audio', false);
                    setisCanceled(true);
                  } else {
                    setprocessLabelTrigger('Uploading audio', true);
                  }
                });
            }
          },
        );
      }
    },
    [
      isCanceled,
      isProcessStarted,
      processIdState,
      audioBase64,
      user,
      videoRef,
      uploadMp3ListenerTriggered,
    ],
  );

  const [transcodeListenerTriggered, settranscodeListenerTriggered] =
    useState<boolean>(false);
  const transcode_Resumable = async () => {
    settranscodeListenerTriggered(true);
    if (audioBlobCache) {
      const data = audioBlobCache;
      const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      setisTranscoded(true);
      setuploadManifest((prev) => ({
        ...prev,
        audio: {
          uploadURL: prev.audio?.uploadURL ?? null,
          blob: audioBlob,
          isUploaded: false,
        },
        isTranscoded: true,
      }));

      if (videoRef.current) {
        // pause(); //stop stopwatch
        const audioURL = URL.createObjectURL(
          new Blob([data.buffer], { type: 'audio/mp3' }),
        );

        setAudioBase64(audioBlob);
        setVideoBase64(videoBlob);

        // const decodedToken = user.token;

        // uploadMp3Process({
        //   process_id: process_id_param,
        //   audioBlob,
        //   decodedToken,
        //   fileName: videoRef.current.title,
        // });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        blobToBase64(audioBlob).then((value: any) => {
          console.log(value);
        });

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
        });
      }
    } else {
      // if (file && file.type === "audio/mp3") return
      setprocessLabelTrigger('Transcoding and uploading video', false);
      const ffmpeg = ffmpegRef.current;
      await ffmpeg.writeFile('input.mp4', await fetchFile(videoURL));
      await ffmpeg.exec([
        '-i',
        'input.mp4',
        // explicitly select the first audio stream from the first input file
        '-map',
        '0:a:0',
        '-af',
        'highpass=f=200, lowpass=f=3000, afftdn=nf=-80:rf=-80',
        '-b:a',
        '64k',
        // handle high frame rate videos
        '-vsync',
        'vfr',
        '-fps_mode',
        'vfr',
        // output only audio (no video)
        '-vn',
        'output.mp3',
      ]);
      const fileData = await ffmpeg.readFile('output.mp3');
      console.log('fileData', fileData);
      const data = new Uint8Array(fileData as ArrayBuffer);
      const audioBlob = new Blob([data.buffer], { type: 'audio/mp3' });
      const videoBlob = new Blob([file!], { type: file?.type || 'video/mp4' });

      setaudioBlobCache(data);

      if (videoRef.current) {
        // pause(); //stop stopwatch
        const audioURL = URL.createObjectURL(
          new Blob([data.buffer], { type: 'audio/mp3' }),
        );

        setAudioBase64(audioBlob);
        setVideoBase64(videoBlob);

        setuploadManifest((prev) => ({
          ...prev,
          isTranscoded: true,
          audio: {
            uploadURL: prev.audio?.uploadURL ?? null,
            blob: audioBlob,
            isUploaded: false,
          },
        }));

        // const decodedToken = user.token;

        // uploadMp3Process({
        //   process_id: process_id_param,
        //   audioBlob,
        //   decodedToken,
        //   fileName: videoRef.current.title,
        // });

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        blobToBase64(audioBlob).then((value: any) => {
          console.log(value);
        });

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
        });
      }
    }
  };

  useEffect(
    function transcodeListener() {
      if (
        processIdState.trim() !== '' &&
        isProcessStarted &&
        !isTranscoded &&
        !transcodeListenerTriggered
      ) {
        transcode_Resumable();
      }
    },
    [
      isProcessStarted,
      processIdState,
      isTranscoded,
      transcodeListenerTriggered,
    ],
  );

  const [handleChunkListenerTriggered, sethandleChunkListenerTriggered] =
    useState<boolean>(false);
  const handleChunkProcess_Resumable = (
    params: {
      process_id: string;
      videoBlob: any;
      file: any;
    },
    presigned_url: string[],
  ) => {
    sethandleChunkListenerTriggered(true);
    handleChunkVideo(params.file, presigned_url, setchunckParts)
      .then((value) => {
        setprocessLabelTrigger('Transcoding and uploading video', false);
        console.log('Chunking upload response', value);
        settotalChunkSize(value);
        setfileuploadstatus((prev) => ({
          ...prev,
          video: true,
        }));
      })
      .catch(() => {
        sethandleChunkListenerTriggered(false);
        setprocessLabelTrigger('Transcoding and uploading video', true);
      });
  };

  useEffect(
    function handleChunkListener() {
      if (
        processIdState.trim() !== '' &&
        isProcessStarted &&
        presigned_url.length !== 0 &&
        !handleChunkListenerTriggered
      ) {
        if (file) {
          setprocessLabelTrigger('Preparing upload links', false);
          const videoBlob = new Blob([file!], {
            type: file?.type || 'video/mp4',
          });

          handleChunkProcess_Resumable(
            {
              process_id: processIdState,
              file,
              videoBlob,
            },
            presigned_url,
          );
        }
      }
    },
    [
      isProcessStarted,
      processIdState,
      file,
      presigned_url,
      handleChunkListenerTriggered,
    ],
  );

  const [
    uploadCompletionListenerTriggered,
    setuploadCompletionListenerTriggered,
  ] = useState<boolean>(false);
  const GetFileURLProcess_Resumable = ({
    fileId,
    roomId,
  }: {
    fileId: string;
    roomId: string;
  }) => {
    setuploadCompletionListenerTriggered(true);
    getVideoLinksMutation(
      {
        process_id: processIdState!,
        file_type: 'mp4',
      },
      {
        onSuccess: async (response) => {
          setprocessLabelTrigger('Preparing your transcript', false);
          if (response.data) {
            // PushToSieveProcess({
            //   presigned_url: response.data.presigned_urls.converted,
            //   processId: processId!,
            //   fileId,
            // });

            if (videoBase64 && audioBase64) {
              const videoUrl = URL.createObjectURL(videoBase64 as Blob);
              const audioUrl = URL.createObjectURL(audioBase64 as Blob);
              Promise.all([
                await persistVideoDataIDB(processId!, {
                  id: processId!,
                  audio_url: audioUrl,
                  file_name: files[0].title || 'input.mp4',
                  source_file_type: files[0].type || 'video',
                  created_at: '',
                  thumbnail: '',
                  video_url: videoUrl,
                }),
                await persistVideoBase64IDB(processId!, videoBase64),
                await persistAudioBase64IDB(processId!, audioBase64),
              ]).then(() => {
                removeFileUploadManifest(processIdState);
                setTimeout(() => {
                  // if (CONFIG.SALINA_URL) {
                  //   window.location.href = `${CONFIG.SALINA_URL}/${fromChat === 'chat' ? `chat?rid=${rid}&processId=${processID}` : `video/transcription?processId=${processID}`}`;
                  // }
                  if (fromChat) {
                    if (callBackFunc) {
                      callBackFunc();
                    }
                  } else {
                    window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${processIdState}&tmpFileId=${fileId}&rid=${roomId}`;
                    // window.location.href = `http://localhost:5174/transcriptions/transcription?processId=${processId}&tmpFileId=${fileId}`;
                  }
                }, 2000);
              });
            }
          }
        },
        onError: async (err: any) => {
          setuploadCompletionListenerTriggered(false);
          setprocessLabelTrigger('Preparing your transcript', true);
          console.log(err);
        },
      },
    );
  };

  useEffect(
    function uploadCompletionListener() {
      if (
        fileIdState.trim() !== '' &&
        roomIdState.trim() !== '' &&
        processIdState.trim() !== '' &&
        isProcessStarted &&
        !uploadCompletionListenerTriggered
      ) {
        GetFileURLProcess_Resumable({
          fileId: fileIdState,
          roomId: roomIdState,
        });
      }
    },
    [
      isProcessStarted,
      fileIdState,
      roomIdState,
      uploadCompletionListenerTriggered,
      processIdState,
    ],
  );

  const [fileIdListenerTriggered, setfileIdListenerTriggered] =
    useState<boolean>(false);
  const CompleteUploadProcess_Resumable = async () => {
    setprocessLabelTrigger('Completing upload', false);
    console.log('CHUNK PARTS: ', chunckParts);
    setfileIdListenerTriggered(true);

    const validatedEtagsList = uploadManifest.chunks.map(
      (chunk: IFileUploadManifestChunk) =>
        ({
          PartNumber: chunk.index,
          ETag: chunk.ETag,
        }) as IPart,
    );

    const nullChecker = validatedEtagsList.filter(
      (flt: IPart) => flt.ETag === null,
    );

    console.log(nullChecker);

    if (nullChecker.length === 0) {
      completeUploadRequest({
        upload_id: uploadIdState!,
        process_id: processIdState!,
        parts: validatedEtagsList.sort((a, b) => a.PartNumber - b.PartNumber),
      })
        .then((response) => {
          if (response.success === true) {
            if (files[0].type === 'video') {
              setprocessLabelTrigger('Creating file', false);
              uploadVideoFileMutation(
                {
                  transcription_id: processIdState!,
                  file_size: files[0].file?.size || 0,
                  platform: 'unified',
                  file: {
                    type: uploadFileTypeChecker(files[0].file?.name || ''),
                    transcription_name: files[0].file?.name || 'input.mp4',
                  },
                },
                {
                  onSuccess: (videoResponse) => {
                    console.log('videoResponse', videoResponse.data.file_id);
                    setfileIdState(videoResponse.data.file_id);
                    setroomIdState(videoResponse.data.chat_room_id);
                    setuploadManifest((prev) => ({
                      ...prev,
                      file_id: videoResponse.data.file_id,
                    }));
                    const apiCallProgress = Math.ceil(100 * (10 / 100));
                    setUploadProgress(
                      (prevProgress) => prevProgress + apiCallProgress,
                    );
                    //   GetFileURLProcess_Resumable({
                    //     fileId: videoResponse.data.file_id,
                    //   });
                  },
                },
              );
            }
          }
        })
        .catch(async (err) => {
          setfileIdListenerTriggered(false);
          setprocessLabelTrigger('Creating file', true);
          console.log(err);
        });
    } else {
      setfileIdListenerTriggered(false);
    }
  };

  const handleAbortUpload = async () => {
    if (uploadId) {
      try {
        await abortUpload({
          process_id: processIdState?.trim()!,
          upload_id: uploadIdState?.trim()!,
        });

        // deleteFileAttachment(index);
      } catch (err) {
        console.log(err);
      }
    }
  };

  useEffect(
    // eslint-disable-next-line consistent-return
    function fileIdListener() {
      if (isProcessStarted && !fileIdListenerTriggered) {
        if (fileuploadstatus.audio && fileuploadstatus.video) {
          if (processIdState?.trim() !== '' && uploadIdState?.trim() !== '') {
            if (totalChunkSize === uploadManifest.chunks.length) {
              setTimeout(() => {
                CompleteUploadProcess_Resumable();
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
      }
    },
    [
      uploadManifest,
      isProcessStarted,
      fileIdState,
      processIdState,
      file,
      uploadIdState,
      fileuploadstatus,
      chunckParts,
      totalChunkSize,
      fileIdListenerTriggered,
    ],
  );

  //   useEffect(() => {
  //     if (fileuploadstatus.audio && fileuploadstatus.video) {
  //       if (processId?.trim() !== '' && uploadId?.trim() !== '') {
  //         if (totalChunkSize === chunckParts.length) {
  //           setTimeout(() => {
  //             CompleteUploadProcess();
  //           }, 3000);
  //         }
  //       }
  //     } else if (files.length > 0) {
  //       const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
  //         event.preventDefault();
  //         await handleAbortUpload();
  //       };

  //       window.addEventListener('beforeunload', handleBeforeUnload);

  //       return () => {
  //         window.removeEventListener('beforeunload', handleBeforeUnload);
  //       };
  //     }
  //   }, [fileuploadstatus, processId, uploadId, chunckParts, totalChunkSize]);
  // end of - Added block for resumable upload

  // Function to remove a file
  const removeFile = useCallback(
    (id: number) => {
      // eslint-disable-next-line @typescript-eslint/no-shadow
      const filtered = files.filter((file: IVid) => file.id !== id);
      setFiles(filtered);
      setError('');

      setprocessIdState('');
      setchunkUploadProgress(0);
      settranscodingProgress(0);
      setUploadProgress(0);
      setuploadIdState('');
      setfileIdState('');
      setroomIdState('');
      setchunckParts([]);
      setchunks([]);

      setisCanceled(false);
      setisProcessStarted(false);
      setisProcessIdtriggered(false);
      setuploadIDListenerTriggered(false);
      setuploadMp3ListenerTriggered(false);
      settranscodeListenerTriggered(false);
      sethandleChunkListenerTriggered(false);
      setuploadCompletionListenerTriggered(false);
      setfileIdListenerTriggered(false);

      setuploadManifest({
        id: null,
        filename: null,
        process_id: null,
        upload_id: null,
        file_id: null,
        isTranscoded: false,
        chunks: [],
        video: null,
        audio: {
          uploadURL: null,
          blob: null,
          isUploaded: false,
        },
      });

      seterrorOccured(false);
      setcurrentError({ timesRetried: 0, currentProcess: '' });
      setprocessLabelTrigger('Ready', false);
      setaudioBlobCache(null);
      setUploadProgress(0);
      settranscodingProgress(0);
      ffmpegRef.current.terminate();
      setLoaded(false);
      setTimeout(() => {
        load();
        reset();
        pause();
        setLoading(false);
        // window.location.reload();
      }, 1500);
    },
    [ffmpegRef],
  );

  // Function to handle form submission
  const submitHandler = (e: any) => {
    e.preventDefault();
    console.log(e);
    // transcode video

    setLoading(true);
    // createProcessID();
    setisProcessStarted(true);
    start();
  };

  // Function to handle abort upload
  //   const handleAbortUpload = async () => {
  //     if (uploadId) {
  //       try {
  //         await abortUpload({
  //           process_id: processId?.trim()!,
  //           upload_id: uploadId?.trim()!,
  //         });

  //         // deleteFileAttachment(index);
  //       } catch (err) {
  //         console.log(err);
  //       }
  //     }
  //   };

  // Function to push audio to sieve
  // const PushToSieveProcess = async ({
  //   presigned_url,
  //   fileId,
  //   processId: process_id,
  // }: {
  //   presigned_url: string;
  //   processId: string;
  //   fileId: string;
  // }) => {
  //   await pushAudioToSieve({
  //     process_id,
  //     url: presigned_url,
  //     file_id: fileId,
  //   })
  //     .then(async () => {
  //       if (videoBase64 && audioBase64) {
  //         const videoUrl = URL.createObjectURL(videoBase64 as Blob);
  //         const audioUrl = URL.createObjectURL(audioBase64 as Blob);
  //         Promise.all([
  //           await persistVideoDataIDB(processId!, {
  //             id: processId!,
  //             audio_url: audioUrl,
  //             file_name: files[0].title || 'input.mp4',
  //             source_file_type: files[0].type || 'video',
  //             created_at: '',
  //             thumbnail: '',
  //             video_url: videoUrl,
  //           }),
  //           await persistVideoBase64IDB(processId!, videoBase64),
  //           await persistAudioBase64IDB(processId!, audioBase64),
  //         ]).then(() => {
  //           setTimeout(() => {
  //             // if (CONFIG.SALINA_URL) {
  //             //   window.location.href = `${CONFIG.SALINA_URL}/${fromChat === 'chat' ? `chat?rid=${rid}&processId=${processID}` : `video/transcription?processId=${processID}`}`;
  //             // }
  //             if (fromChat) {
  //               if (callBackFunc) {
  //                 callBackFunc();
  //               }
  //             } else {
  //               // window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${processId}`;
  //               window.location.href = `http://localhost:5174/transcriptions/transcription?processId=${processId}`;
  //             }
  //           }, 2000);
  //         });
  //       }
  //     })
  //     .catch(async (err) => {
  //       console.log(err);
  //     });
  // };

  // Function to get file URL process
  // const GetFileURLProcess = ({ fileId }: { fileId: string }) => {
  //   getVideoLinksMutation(
  //     {
  //       process_id: processId!,
  //       file_type: 'mp4',
  //     },
  //     {
  //       onSuccess: async (response) => {
  //         setprocessLabelTrigger('Preparing your transcript', false);
  //         if (response.data) {
  //           // PushToSieveProcess({
  //           //   presigned_url: response.data.presigned_urls.converted,
  //           //   processId: processId!,
  //           //   fileId,
  //           // });

  //           if (videoBase64 && audioBase64) {
  //             const videoUrl = URL.createObjectURL(videoBase64 as Blob);
  //             const audioUrl = URL.createObjectURL(audioBase64 as Blob);
  //             Promise.all([
  //               await persistVideoDataIDB(processId!, {
  //                 id: processId!,
  //                 audio_url: audioUrl,
  //                 file_name: files[0].title || 'input.mp4',
  //                 source_file_type: files[0].type || 'video',
  //                 created_at: '',
  //                 thumbnail: '',
  //                 video_url: videoUrl,
  //               }),
  //               await persistVideoBase64IDB(processId!, videoBase64),
  //               await persistAudioBase64IDB(processId!, audioBase64),
  //             ]).then(() => {
  //               setTimeout(() => {
  //                 // if (CONFIG.SALINA_URL) {
  //                 //   window.location.href = `${CONFIG.SALINA_URL}/${fromChat === 'chat' ? `chat?rid=${rid}&processId=${processID}` : `video/transcription?processId=${processID}`}`;
  //                 // }
  //                 if (fromChat) {
  //                   if (callBackFunc) {
  //                     callBackFunc();
  //                   }
  //                 } else {
  //                   window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${processId}&tmpFileId=${fileId}`;
  //                   // window.location.href = `http://localhost:5174/transcriptions/transcription?processId=${processId}&tmpFileId=${fileId}`;
  //                 }
  //               }, 2000);
  //             });
  //           }
  //         }
  //       },
  //       onError: async (err: any) => {
  //         setprocessLabelTrigger('Preparing your transcript', true);
  //         console.log(err);
  //       },
  //     },
  //   );
  // };

  // Function to complete upload process
  // const CompleteUploadProcess = async () => {
  //   setprocessLabelTrigger('Completing upload', false);
  //   console.log('CHUNK PARTS: ', chunckParts);
  //   completeUploadRequest({
  //     upload_id: uploadId!,
  //     process_id: processId!,
  //     parts: chunckParts.sort((a, b) => a.PartNumber - b.PartNumber),
  //   })
  //     .then((response) => {
  //       if (response.success === true) {
  //         if (files[0].type === 'video') {
  //           setprocessLabelTrigger('Creating file', false);
  //           uploadVideoFileMutation(
  //             {
  //               transcription_id: processId!,
  //               file_size: files[0].file?.size || 0,
  //               platform: 'unified',
  //               file: {
  //                 type: uploadFileTypeChecker(files[0].file?.name || ''),
  //                 transcription_name: files[0].file?.name || 'input.mp4',
  //               },
  //             },
  //             {
  //               onSuccess: (videoResponse) => {
  //                 console.log('videoResponse', videoResponse.data.file_id);
  //                 GetFileURLProcess({
  //                   fileId: videoResponse.data.file_id,
  //                 });
  //               },
  //             },
  //           );
  //         }
  //       }
  //     })
  //     .catch(async (err) => {
  //       setprocessLabelTrigger('Creating file', true);
  //       console.log(err);
  //     });
  // };

  // useEffect to load FFmpeg and handle termination
  useEffect(() => {
    if (!loaded) {
      console.log('Loading ffmpeg');
      load(); // load ffmpeg
    }

    return () => {
      ffmpegRef.current.terminate();
      setLoaded(false);
    };
  }, []);

  // useEffect to check cross-origin isolation
  useEffect(() => {
    crossOriginIsolationCheckerWorker.onmessage = (event) => {
      console.log({ crossOriginIsolated: event.data });
    };
  }, []);

  // useEffect to handle upload completion
  // eslint-disable-next-line consistent-return
  //   useEffect(() => {
  //     if (fileuploadstatus.audio && fileuploadstatus.video) {
  //       if (processId?.trim() !== '' && uploadId?.trim() !== '') {
  //         if (totalChunkSize === chunckParts.length) {
  //           setTimeout(() => {
  //             CompleteUploadProcess();
  //           }, 3000);
  //         }
  //       }
  //     } else if (files.length > 0) {
  //       const handleBeforeUnload = async (event: BeforeUnloadEvent) => {
  //         event.preventDefault();
  //         await handleAbortUpload();
  //       };

  //       window.addEventListener('beforeunload', handleBeforeUnload);

  //       return () => {
  //         window.removeEventListener('beforeunload', handleBeforeUnload);
  //       };
  //     }
  //   }, [fileuploadstatus, processId, uploadId, chunckParts, totalChunkSize]);

  // useEffect(() => {
  //   resetUploadStore();
  // }, []);

  const retryProcess = () => {
    reset();
    start();
    setuploadManifest({
      id: null,
      filename: null,
      process_id: null,
      upload_id: null,
      file_id: null,
      isTranscoded: false,
      chunks: [],
      video: null,
      audio: {
        uploadURL: null,
        blob: null,
        isUploaded: false,
      },
    });
    handleAbortUpload();
    // createProcessID();
    setisProcessStarted(false);
    setTimeout(() => {
      setisProcessStarted(true);
    }, 1500);
  };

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
          title={file?.name || 'input.mp4'}
        />
      )}
      {/* HEADINGS */}
      <div className="text-center">
        <Heading level={3} className="text-center font-bold mb-2 text-[#000]">
          {modalLang.uploadFiles.heading}
        </Heading>

        <SubHeading
          level={3}
          className="text-center mb-2 text-[#697586] font-medium"
        >
          {modalLang.uploadVideo.subHeading}
        </SubHeading>
        <br />
        <div className="mt-3 space-y-[.1rem]">
          <p className="text-[.77rem] text-[#697586CC] font-normal">
            Please note that you can only upload 1 video at this time.
          </p>
        </div>
        <br />
      </div>
      {/* UPLOAD FROM COMPUTER */}
      <form onSubmit={submitHandler}>
        {files.length === 0 && (
          <label>
            {loaded ? (
              <div
                id="transcoder-input-file-upload"
                className={cn(
                  'flex flex-col items-center justify-center gap-3 w-full mb-2 cursor-pointer rounded-lg border border-dashed px-4 py-6 transition-colors hover:border-primary-500 border-gray-500 group',
                  dragging && 'border-primary-500',
                  !loaded && 'opacity-[0.5] pointer-events-none',
                )}
                onDragOver={(e) => dragOver(e, true)}
                onDragLeave={(e) => dragOver(e, false)}
                onDrop={dropHandler}
              >
                {/* <Upload
                className={cn(
                  "w-[5rem] [&>path]:fill-black"
                  //   uploadFrom === "/chat" && "[&>path]:fill-primary-500"
                )} // [&>path]:fill-primary-500
              /> */}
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
                  AAC, AVI, FLAC, FLV, M4A, M4V, MOV, MP3, MP4, OGG, OGV, WAV,
                  WEBM, WMV
                </p>

                <input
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
                {ffmpegError ? (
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
            progress={uploadProgress}
            isResumable
            transcodeProgress={transcodingProgress}
          />
        ))}

        {!!error.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {error}
          </BodyText>
        )}

        {!!files.length && !errorOccured && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={
              // (!!error.length &&
              //   error === modalLang.uploadVideo.err.upload.exist) ||
              loading || uploadProgress > 0
            }
            className="w-full mt-2"
            type="submit"
            // loading={loading}
          >
            {uploadProgress > 0 ? 'Please wait...' : 'Upload'}
          </Button>
        )}
        {!!files.length && uploadProgress > 0 && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            // disabled={}
            className="w-full mt-2"
            type="button"
            onClick={() => {
              if (isProcessStarted) {
                pause();
                cancelSource.cancel();
              } else {
                start();
                setuploadIDListenerTriggered(false);
                setuploadMp3ListenerTriggered(false);
              }
              setisProcessStarted(!isProcessStarted);
            }}
            // loading={loading}
          >
            {isProcessStarted ? 'Pause Upload' : 'Resume Upload'}
          </Button>
        )}
        {!!files.length && errorOccured && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={!errorOccured}
            className="w-full mt-2"
            onClick={() => {
              if (currentError.timesRetried >= 3) {
                reset();
                pause();
                setuploadManifest({
                  id: null,
                  filename: null,
                  process_id: null,
                  upload_id: null,
                  file_id: null,
                  isTranscoded: false,
                  chunks: [],
                  video: null,
                  audio: {
                    uploadURL: null,
                    blob: null,
                    isUploaded: false,
                  },
                });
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
        )}
        {!!files.length && (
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
        )}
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

export default ResumableUploadCardModal;
