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
  persistAudioBase64IDB,
  persistVideoBase64IDB,
  persistVideoDataIDB,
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
import BodyText from '../Typography/BodyText';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import SelectedVideo from '../UploadVideo/SelectedVideo';
import TranscoderVModel from '@/core/services/Transcoder';
import { Transcoder } from '@/core/viewmodel/ResumableUpload';

// Define component props
interface Props {
  fromChat?: boolean;
  callBackFunc?: () => void;
}

interface ICurrentError {
  timesRetried: number;
  currentProcess: string;
}

const UploadTranscoderCard = ({ fromChat, callBackFunc }: Props) => {
  const { minutes, seconds, start, reset, pause } = useStopwatch();
  const { theme } = useTheme();

  const {
    createProcessId,
    getUploadLinks,
    abortUpload,
    completeUploadRequest,
    promisedUploadRequest,
    getVideoLinksDao,
    // uploadVideoFileMutaion,
  } = useUploadVideo();

  const ResumableUpload: Transcoder = useMemo(() => new TranscoderVModel(), []);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoURL, setVideoURL] = useState('');
  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [isFfmpedLoaded, setIsFfmpedLoaded] = useState(false);

  const [transcodingProgress, seTtranscodingProgress] = useState<number>(0);

  const [currentProcessId, setCurrentProcessId] = useState<string | null>(null);

  const [isTranscoding, setIsTranscoding] = useState(false);

  const [error, setError] = useState('');

  const [currentError, setcurrentError] = useState<ICurrentError>({
    timesRetried: 0,
    currentProcess: '',
  });

  const [isDragging, setDragging] = useState(false);

  const uploadMp3Process_Resumable = async (params: {
    process_id: string;
    audioBlob: Blob;
    decodedToken?: string;
    fileName: string;
  }) => {
    try {
      console.log({ params });

      const fileType = uploadFileTypeChecker(params.fileName);
      const fileSize = params.audioBlob.size;

      // setuploadMp3ListenerTriggered(true);
      // setprocessLabelTrigger('Uploading audio', false);
      await getUploadLinks({
        process_id: params.process_id,
        extension: 'mp3',
        // extension: getFileExtension(params.fileName),
        file_size: fileSize,
      }).then((response) => {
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
          // cancelSource,
        ).then(() => {
          window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${params.process_id}&tmpFileId=${123}&fileType=${fileType}&fileSize=${fileSize}`;
        });
      });
    } catch (err) {
      console.log(err);
    }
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
        console.log(error_message);
        //   setisProcessStarted(false);
        setcurrentError({
          timesRetried: 3,
          currentProcess: error_message,
        });
      },
    );

    // setLoaded(true);
    const intervalLoadChecker = setInterval(() => {
      setIsFfmpedLoaded(ResumableUpload.isLoaded);

      if (ResumableUpload.isLoaded) {
        clearInterval(intervalLoadChecker);
      }
    }, 1000);
  };

  const createProcessID_Resumable = async () => {
    if (videoRef.current) {
      const fileType = files[0].type;

      let blobFile: Blob | null = null;

      if (fileType === 'video') {
        const file = files[0].file;
        blobFile = new Blob([file!], {
          type: fileType || file?.type || 'video/mp4',
        });
      }

      try {
        await createProcessId({
          file_size: blobFile?.size || 0,
          transcription_name: videoRef.current.title,
          duration_in_seconds: videoRef.current.duration,
        })
          .then((response) => {
            const { process_id } = response;
            setCurrentProcessId(process_id);
            handleTranscoding({ processId: process_id });
          })
          .catch(() => {
            // setisProcessIdtriggered(false);
            // setprocessLabelTrigger('Initializing process', true);
          });
      } catch (err) {
        // setisProcessIdtriggered(false);
        // setprocessLabelTrigger('Initializing process', true);
        // console.log(err);
      }
    }
  };

  const handleTranscoding = async ({ processId }: { processId: string }) => {
    const fileType = files[0].type;

    if (fileType === 'video') {
      const uploadFileType = uploadFileTypeChecker(files[0].title);

      if (uploadFileType === 'audio') {
        const audioBlob = new Blob([files[0].file!], {
          type: files[0].type,
        });
        persistAudioBase64IDB(processId!, files[0].file!);
        uploadMp3Process_Resumable({
          process_id: processId,
          audioBlob: audioBlob,
          // decodedToken: user.token,
          fileName: files[0].title || '',
        });
        seTtranscodingProgress(100);
        return;
      }

      setIsTranscoding(true);

      const data = await ResumableUpload.processMedia(files[0].file!);

      console.log({ transcodedData: data });

      const uint8Array = new Uint8Array(data.buffer);
      const audioBlob = new Blob([uint8Array], { type: 'audio/mp3' }); // or 'audio/mp3', etc.
      const audioFile = new File(
        [audioBlob],
        files[0].file?.name || 'transcoded-audio.webm',
        {
          type: 'audio/mp3',
        },
      );

      uploadMp3Process_Resumable({
        process_id: processId,
        audioBlob: audioBlob,
        // decodedToken: user.token,
        fileName: files[0].title || '',
      });

      persistVideoBase64IDB(processId!, files[0].file!);
      persistAudioBase64IDB(processId!, audioFile);
    }
  };

  const submitHandler = (e: any) => {
    e.preventDefault();

    // setLoading(true);
    // setisProcessStarted(true);

    createProcessID_Resumable();
    start();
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
    reset();
    pause();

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

      if (duration === Infinity || isNaN(duration)) {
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
      setError('');
    }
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
    // eslint-disable-next-line @typescript-eslint/no-shadow\
    const filtered = files.filter((file: IVid) => file.id !== id);
    setFiles(filtered);
    setError('');

    seTtranscodingProgress(0);
    setIsTranscoding(false);

    // setprocessIdState('');
    // setchunkUploadProgress(0);
    // setprocessIdState('');
    // setchunkUploadProgress(0);
    // settranscodingProgress(0);
    // setUploadProgress(0);
    // setuploadIdState('');
    // // setfileIdState('');
    // // setroomIdState('');
    // setchunckParts([]);
    // setchunks([]);

    // setisCanceled(false);
    // setisProcessStarted(false);
    // setisProcessIdtriggered(false);
    // setuploadIDListenerTriggered(false);
    // setuploadMp3ListenerTriggered(false);
    // settranscodeListenerTriggered(false);
    // sethandleChunkListenerTriggered(false);
    // setuploadCompletionListenerTriggered(false);
    // setfileIdListenerTriggered(false);

    // setuploadManifest({
    //   id: null,
    //   filename: null,
    //   process_id: null,
    //   upload_id: null,
    //   file_id: null,
    //   isTranscoded: false,
    //   chunks: [],
    //   video: null,
    //   audio: {
    //     uploadURL: null,
    //     blob: null,
    //     isUploaded: false,
    //   },
    // });

    // seterrorOccured(false);
    // setcurrentError({ timesRetried: 0, currentProcess: '' });
    // setprocessLabelTrigger('Ready', false);
    // setaudioBlobCache(null);
    // setUploadProgress(0);
    // settranscodingProgress(0);
    // ResumableUpload.terminate();
    // setLoaded(false);
    // setTimeout(() => {
    //   load();
    //   ResumableUpload.reload();
    //   reset();
    //   pause();
    //   setLoading(false);
    // }, 1500);
  }, []);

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
            {isFfmpedLoaded ? (
              <div
                id="transcoder-input-file-upload"
                className={cn(
                  'flex flex-col items-center justify-center gap-3 w-full mb-2 cursor-pointer rounded-lg border border-dashed px-4 py-6 transition-colors hover:border-primary-500 border-gray-500 group',
                  isDragging && 'border-primary-500',
                  !isFfmpedLoaded && 'opacity-[0.5] pointer-events-none',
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
                  disabled={!isFfmpedLoaded}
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
          />
        ))}

        {!!error.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {error}
          </BodyText>
        )}

        {!!files.length && (
          <Button
            autoFocus
            id="video-upload-btn-video-file"
            disabled={transcodingProgress > 0 || isTranscoding}
            className="w-full mt-2"
            type="submit"
            // loading={loading}
          >
            {transcodingProgress > 0 || isTranscoding
              ? 'Please wait...'
              : 'Upload'}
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
