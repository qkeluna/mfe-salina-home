/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-return-assign */
/* eslint-disable no-useless-escape */
/* eslint-disable jsx-a11y/anchor-is-valid */
import CircledClose from '@/assets/icons/CircledClose';
import Button from '@/components/ui/button';
import Input from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
// import { useLinkProcess } from '@/dataServices/salina';
// import useUploadFile from '@/hooks/useUploadFile';
import useWebSocketHook from '@/hooks/useWebsocket';
import { MAXIMUM_UPLOADS, URL_REGEX } from '@/lib/constants';
// import { toTitleCase } from '@/lib/helpers/toTitleCase';
// import { chatWithVideo } from '@/lib/lang/chatWithVideoLang';
import useUploadFile, {
  CreateFileIdAndRoomIdProps,
} from '@/hooks/useUploadFile';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { persistVideoData } from '@/lib/helpers/localforagehelper';
import {
  extractServerErrorMessage,
  getHostname,
  getTotalPercentage,
  secondsToDuration,
} from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { modalLang } from '@/lib/lang/modalLang';
import { toastLang } from '@/lib/lang/toastLang';
import { UPLOAD_LANG } from '@/lib/lang/uploadLang';
import { IVid } from '@/lib/typings/ILinkUpload';
import { ITranscribeSchema } from '@/lib/typings/ISalina';
import { cn } from '@/lib/utils';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { mainStore } from '@/zustand/stores/mainStore';
import { usetranscribeStore } from '@/zustand/stores/transcribeStore';
import { usevideoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import _ from 'lodash';
import { Link } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
// import { getVideoId } from "@/lib/stringHelpers";
import { uploadProgressService } from '@/dataServices/bebot/uploadProgress';
import {
  useLinkProcessService,
  userVideoInfoService,
} from '@/dataServices/salina';
import useCreateVideoChatService, {
  CreateChatRoomPayload,
} from '@/dataServices/salina/createVideoChat';
import { useIdiomServices } from '@/dataServices/salina/idiomsService';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { IVideo } from '@/zustand/stores/videoStore';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import BodyText from '../Typography/BodyText';
import SelectedVideo from '../UploadVideo/SelectedVideo';

// import { chatWithVideo } from "@/lib/lang/chatWithVideoLang";
// import { useLinkUploadService } from "@/services/salina";

interface Props {
  setActiveMode: (mode: 'none' | 'upload' | 'link') => void;
  isInHomeCard?: boolean;
  multipleFiles?: boolean;
  video: any;
  setVideo: any;
  start: () => void;
}

type UploadStatus = {
  status: 'inTranscribe' | 'inTranscript' | 'inDlp';
} & (
  | { status: 'inTranscribe' | 'inDlp'; processId: string }
  | { status: 'inTranscript'; fileId: string }
);

const FromLink = ({
  setActiveMode,
  isInHomeCard,
  multipleFiles,
  video,
  setVideo,
  start,
}: Props) => {
  const location = useLocation();
  const { pathname } = location;

  const [searchParams] = useSearchParams();
  const chatRoomIdFromParams = searchParams.get('rid');

  const { toast } = useToast();
  const isInMyFiles = pathname === '/files';
  // const isInMakeWithAi = pathname.includes("makewithai");
  const isInHome = pathname.includes('/home');

  const [downloadProgress, setProgress] = useState(0);
  const [progressBar, setProgressBar] = useState({
    transcribeProgress: 0,
    transcriptProgress: 0,
    dlpProgress: 0,
  });

  const [currentStatus, setCurrentStatus] = useState<UploadStatus>();
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    selectedModel,
    closeModal,
    setSelectedPlatform,
    setOpenUploadVideoModal,
    setSelectedSearchSource,
  } = mainStore();
  const { setCurrentFileId } = useFileStore();
  const { getVideoMetadata, isLoadingLinkMetaData } = useUrlValidator();
  const { resetChatWithVideo } = useChatWithVideo();
  const { setVideoLink } = usetranscribeStore();
  const { reset: resetZustandBotResponseValue, setBotResponse } =
    useChatBotResponseStore();
  const { setResetPlayerState, setShowPip, videoPlayer, setVideoPlayer } =
    usevideoPlayerStore();
  const { uploadVideoLink } = useUploadFile();
  const { vidToProcess } = useChatWithVideo();

  const { useCreateVideoChat } = useCreateVideoChatService();
  const { mutateAsync: mutateCreateFileIdAndRoomId } =
    useMutation(useCreateVideoChat);

  const { transcriptAnalyzer } = useIdiomServices();
  // const { setCurrentRoomId } = useChatroomStore();
  const { setUploadVideoModalOpen, setIsVideoAttaching, setIsUploadingFile } =
    useChatStore([
      'setUploadVideoModalOpen',
      'setIsVideoAttaching',
      'setIsUploadingFile',
    ]);
  const { createChatRoom } = bebotChatroomService();
  // const { useLinkUpload } = useLinkUploadService();
  // const { mutateAsync } = useMutation(useLinkUpload);
  // const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  const { getFileProgressDao } = uploadProgressService();
  const { mutateAsync: getFileProgressStatus } =
    useMutation(getFileProgressDao);

  const { userVideoInfo } = userVideoInfoService();

  const { useLinkProcess } = useLinkProcessService();
  const { mutateAsync: mutateAsyncProcessVid } = useMutation(useLinkProcess);

  // const { transcriptAnalyzer } = useIdiomServices();

  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);
  const {
    resetState,
    setUploadToApp,
    uploadToApp,
    uploadedDlpPercentage,
    currentStateInWords,
    uploadedTranscriptPercentage,
    uploadedTranscribePercentage,
  } = useUploadStore();
  // const { setUploadToApp } = useFilesCollectionStore();
  const { dlpMessage } = useWebSocketHook();
  // const { videoInfo } = useUploadFile();

  const [isLoading, setIsLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<IVid>();

  const upload = uploadToApp.UploadedFiles[0];

  // const [downloadMessage, setDownloadMessage] = useState({
  //   status: 'Downloading',
  //   download_percent: 0,
  // });

  const navigate = useNavigate();
  const formRef = useRef<any>(null);

  // const getVideoMetaData = async ({ link }: { link: string }) => {
  //   setIsVerifyingLink(true);
  //   try {
  //     const linkMedaDataResult = await getLinkMetaDataMutation({ link });
  //     setIsVerifyingLink(false);
  //     return linkMedaDataResult.data;
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploading.error.title,
  //       description: message || 'Unable to get link metadata',
  //     });
  //   }
  // };

  const resetHandler = () => {
    formRef.current.reset();
    setActiveMode(video.validLinks.length ? 'link' : 'none');
    setVideo({ validLinks: video.validLinks, error: '', exist: false });
  };

  const validateVideo = async () => {
    const uploadLink = formRef.current.uploadLink.value.split('&')[0];
    const isInvalidLink = !URL_REGEX.test(uploadLink);

    if (!uploadLink) {
      resetHandler();
    }

    // * change the max upload size to your desire
    const isOnMaxCount = video.validLinks.length + 1 === MAXIMUM_UPLOADS;

    const isExist = video.validLinks.some(
      (vid: any) => vid.link === uploadLink,
    );

    if (!uploadLink.length) {
      return;
    }

    if (isInvalidLink && !!uploadLink.length) {
      setVideo({ error: modalLang.uploadVideo.err.link.url });
      return;
    }

    if (isExist) {
      setVideo({ exist: true });
      return;
    }

    const result = await getVideoMetadata(uploadLink);

    if (result?.data?.is_live || !result?.success) {
      return setVideo({ error: modalLang.uploadVideo.err.link.url });
    }

    // * uncomment for multiple upload for the user information
    if (isOnMaxCount && multipleFiles)
      setVideo({ isOnLimit: modalLang.uploadVideo.err.link.limit });

    const vidInfo: IVid = {
      type: 'link',
      title: uploadLink,
      duration: result.data ? result.data.duration?.toFixed(2) || '' : '',
      id: Math.random() * 9999,
      link: uploadLink,
    };

    // if (isInMyFiles || isInHomeCard) {
    vidInfo.to_be_summarized = true;
    // }

    if (chatRoomIdFromParams) {
      vidInfo.currentChatRoomId = chatRoomIdFromParams;
    }

    setVideo({
      exist: false,
      validLinks: [...video.validLinks, vidInfo],
      error: '',
    });

    formRef.current.reset();
  };

  const removeLink = (id: number) => {
    const filtered = video.validLinks.filter((vid: IVid) => vid.id !== id);

    setActiveMode(video.validLinks.length ? 'link' : 'none');
    setVideo({ validLinks: filtered, url: '', isOnLimit: '' });
  };

  const debounceHandler = _.debounce(validateVideo, 250);

  useEffect(() => {
    const { url, validLinks } = video;

    const mode = !!url.length || !!validLinks.length ? 'link' : 'none';
    setActiveMode(mode);
  }, [video.url, video.validLinks.length]);

  // const processLink = async () => {
  //   try {
  //     const response = await mutateAsyncProcessVid({
  //       process_id: vidToProcess._id,
  //     });
  //     videoInfo({ processId: response.process_id });
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);

  //     toast({
  //       variant: 'destructive',
  //       title: chatWithVideo.uploading.error.title,
  //       description: message || chatWithVideo.uploading.error.description,
  //     });
  //   }
  // };

  const handleCreateChatroom = async () => {
    try {
      const response = await createChatroomMutation({ is_ai_search: true });
      setSelectedPlatform('salina');
      navigate(`/chat?rid=${response.data}`, {
        state: { link: video.validLinks[0].link, type: 'link' },
        replace: true,
      });
      closeModal();
      setUploadToApp({
        UploadedFiles: video.validLinks,
        currentChatRoomId: response.data,
      });
      setResetPlayerState();
    } catch (error) {
      const { message } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: message || errorLang.tryAgain,
      });
    }
  };

  const getProgressBarPercentage = () => {
    return getTotalPercentage([
      progressBar.dlpProgress || uploadedDlpPercentage,
      progressBar.transcribeProgress || uploadedTranscribePercentage,
      progressBar.transcriptProgress || uploadedTranscriptPercentage,
    ]);
  };

  const getUploadedProgess = async ({ fileId }: { fileId: string }) => {
    try {
      const responseProgress = await getFileProgressStatus({
        file_id: fileId,
      });

      // Ensure we're working with a number for progress
      const currentProgress =
        typeof responseProgress.data === 'number'
          ? responseProgress.data
          : responseProgress.data?.progress || 0;

      setProgressBar((prev) => ({
        ...prev,
        transcriptProgress: currentProgress,
      }));

      if (currentProgress !== 100 || responseProgress.data?.status !== 'Done') {
        setTimeout(() => getUploadedProgess({ fileId }), 700);
        return;
      }

      setIsProcessing(false);

      if (vidToProcess._id) {
        // Create a File object from the video URL
        const videoFile = new File([], vidToProcess.name || 'video', {
          type: 'video/mp4',
        });

        const videoData: IVideo = {
          id: vidToProcess._id,
          audio_url: '',
          file_name: vidToProcess.name || '...',
          source_file_type: 'youtube',
          created_at: '',
          audio_base64: '',
          thumbnail: '',
          video_base64: '',
          video_url: vidToProcess.link,
          video_source: videoFile, // Use the File object
        };

        await persistVideoData('files', vidToProcess._id, videoData);

        setTimeout(() => {
          const baseUrl = window.location.origin;
          window.location.href = `${baseUrl}/transcription/transcript?processId=${vidToProcess._id}&fileId=${fileId}`;
        }, 2000);
      }

      setCurrentStatus(undefined);
    } catch (error) {
      const { message } = extractServerErrorMessage(error);
      toast({
        variant: 'destructive',
        title: UPLOAD_LANG.transcript.error.title,
        description:
          message || UPLOAD_LANG.transcript.error.description(upload.title),
      });
    }
  };

  const createFileIdAndRoomId = async (params: CreateFileIdAndRoomIdProps) => {
    const { fileName, processId, videoSource, uploadedFileType, fileSize } =
      params;

    const payload: CreateChatRoomPayload = {
      transcription_id: processId,
      file_name: fileName,
      file_size: fileSize,
      platform: 'unified',
      file: {
        type: uploadedFileType ?? getHostname(videoSource),
        transcription_name: fileName,
      },
    };

    try {
      const response: any = await mutateCreateFileIdAndRoomId(payload);
      const fileId = response.file_id;
      setCurrentFileId(fileId);
      await getUploadedProgess({
        fileId,
      });

      await transcriptAnalyzer({
        process_id: processId,
        type: 'idiom',
      });

      setCurrentStatus({ status: 'inTranscript', fileId });
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: serverResponse || UPLOAD_LANG.createChatroom.error.title,
        description:
          message || UPLOAD_LANG.createChatroom.error.description(upload.title),
      });
    }
  };

  const getVideoInfo = async ({
    processId,
    fileName,
  }: {
    processId: string;
    fileName?: string;
    hasVideoLink?: boolean;
    hasPIP?: boolean;
  }) => {
    const payload = {
      _id: processId,
      video_source: '',
      created_by: '',
      updated_by: '',
      process_status: '',
    };

    try {
      const response = await userVideoInfo(payload);
      const { data } = response;
      const transcription: ITranscribeSchema = data[0];
      const responseProcessId = transcription._id;
      const progressBarAsString = transcription.progress_bar.percentDone;
      const progressBarAsNumber =
        transcription.progress_bar.percentDoneAsNumber;
      const progressStatus = transcription.process_status;
      // const displayStatus = transcription.current_process;

      // if (progressStatus === 'locked') {
      //   setCurrentStateInWords(progressStatus);

      //   toast({
      //     variant: 'default',
      //     title: chatWithVideo.noToken.error.title,
      //     description: chatWithVideo.creating.error.description,
      //   });
      //   resetZustandBot();

      //   redirectToHome();

      //   return '';
      // }

      // setUploadedInfo(transcription);

      // setDisplayCurrentStatus(
      //   displayStatus || "Reeling in those sweet, sweet words 🎥🔍"
      // );

      setVideoInfo({
        duration: '',
        title: transcription.transcription_name,
        id: 0,
        link: transcription.video_source,
        type: 'link',
      });

      setProgressBar((prev) => ({
        ...prev,
        transcribeProgress: progressBarAsNumber,
      }));

      if (progressBarAsString !== '100%' || progressStatus !== 'done') {
        setTimeout(() => {
          getVideoInfo({ processId: responseProcessId });
        }, 1000);

        return;
      }

      // setCurrentStatus({
      //   status: "inTranscribe",
      //   processId: responseProcessId,
      // });

      const neededParams: CreateFileIdAndRoomIdProps = {
        fileName: transcription.transcription_name! || fileName!,
        processId: transcription._id,
        fileType: transcription.file_type,
        progressBar: transcription.progress_bar.percentDone,
        uploadedFileType: transcription.upload_file_type!,
        videoSource: transcription.video_source,
        fileSize: transcription.file_size_in_bytes!,
      };

      await createFileIdAndRoomId(neededParams);
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: serverResponse || UPLOAD_LANG.getVideoInformation.error.title,
        description:
          message ||
          UPLOAD_LANG.getVideoInformation.error.description(upload.title),
      });
    }

    // return '';
  };

  // useEffect(() => {
  //   if (isCached) {

  //   }
  // }, [isCached]);

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!video.validLinks.length) return;
    start();
    setIsProcessing(true);
    setIsUploadingFile(true);
    setIsLoading(true);
    resetChatWithVideo();
    resetState();
    resetZustandBotResponseValue();
    setSelectedSearchSource(undefined);
    // setDownloadInProgress(true);

    // setBotResponse({ isDone: false });

    // * go to fileUpload tsx

    if (isInHome && !isInHomeCard) {
      setBotResponse({ isDone: false });
      setIsVideoAttaching(true);
      handleCreateChatroom();

      setVideoLink('');
      setShowPip(false);
    }

    if (isInMyFiles) {
      closeModal();
      setUploadToApp({ UploadedFiles: video.validLinks });
    }

    if (isInHomeCard) {
      closeModal();
      setUploadToApp({ UploadedFiles: video.validLinks });
      setOpenUploadVideoModal(true);
    }

    if (!isInHomeCard) {
      setSelectedPlatform('salina');
      setVideoPlayer({
        ...videoPlayer,
        videoIsPlaying: false,
      });

      setUploadVideoModalOpen(false);
      setIsVideoAttaching(true);

      // setVideoLink('');
      setShowPip(false);

      setUploadToApp({ UploadedFiles: video.validLinks });

      uploadVideoLink({
        link: video.validLinks[0].link,
        selectedModel,
        proceedDlp: true,
      }).then((response: any) => {
        // setIsCached(response.cached);
        setCurrentStatus({
          status: 'inDlp',
          processId: response.process_id!,
        });
        setProgressBar((prev) => ({
          ...prev,
          dlpProgress: 100,
          // transcribeProgress: response.cached ? 100 : 0,
        }));

        if (response.cached) {
          getVideoInfo({ processId: vidToProcess._id! });
        }
      });

      // mutateAsync(
      //   {
      //     transcription_name: video.validLinks[0].link,
      //     video_source: video.validLinks[0].link,
      //     app_from: "unified_app",
      //   },
      //   {
      //     onSuccess: async (response: any) => {
      //       setVideoLink("");
      //       setShowPip(false);

      //       addVid({
      //         link: video.validLinks[0].link,
      //         model: selectedModel,
      //         _id: response.process_id,
      //         name: getVideoId(video.validLinks[0].link),
      //       });
      //       setUploadVideoModalOpen(false);
      //       setIsVideoAttaching(true);
      //     },
      //     onError: (error: any) => {
      //       const { message } = extractServerErrorMessage(error);

      //       toast({
      //         variant: "destructive",
      //         title: chatWithVideo.uploading.error.title,
      //         description: message || chatWithVideo.uploading.error.description,
      //       });
      //     },
      //   }
      // );
    }

    // closeModal();
  };

  const processLink = async ({ processId }: { processId: string }) => {
    try {
      const response = await mutateAsyncProcessVid({
        process_id: processId,
      });

      getVideoInfo({ processId: response.process_id });

      setCurrentStatus({
        status: 'inTranscribe',
        processId: response.process_id,
      });
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);

      toast({
        variant: 'destructive',
        title: serverResponse || UPLOAD_LANG.linkProcess.error.title,
        description:
          message || UPLOAD_LANG.linkProcess.error.description(upload.title),
      });
    }
  };

  useEffect(() => {
    setProgress(uploadedDlpPercentage);
    // console.log(currentStateInWords);
    if (
      currentStateInWords === 'download_finished' ||
      currentStateInWords === 'done'
    ) {
      if (currentStatus?.status === 'inDlp') {
        processLink({ processId: vidToProcess._id! });
      }
      // getVideoInfo({
      //   processId: vidToProcess._id || "",
      // });
    }
  }, [
    uploadedDlpPercentage,
    currentStateInWords,
    vidToProcess,
    upload,
    currentStatus,
  ]);

  useEffect(() => {
    if (!dlpMessage) return;
    const jsonMessage: any = dlpMessage;

    const downloadPercentage = jsonMessage.download_percent;

    if (downloadPercentage) {
      setProgress(downloadPercentage > 100 ? 0 : downloadPercentage);
      setProgressBar((prev) => ({
        ...prev,
        dlpProgress: downloadPercentage > 100 ? 0 : downloadPercentage,
      }));
    }

    // Number(downloadPercentage.toString().substring(0, 2))

    if (jsonMessage.stage_description) {
      // setDisplayCurrentStatus(
      //   jsonMessage.stage_description ||
      //     "Capturing inspiration from the digital airwaves. 📥"
      // );
    }

    if (
      jsonMessage.stage === 'download_finished' ||
      jsonMessage.stage === 'done'
    ) {
      if (currentStatus?.status === 'inDlp') {
        processLink({ processId: currentStatus.processId });
      }
    }
  }, [dlpMessage]);

  return (
    <form ref={formRef} onSubmit={submitHandler} onInput={debounceHandler}>
      <div className="w-full">
        {video.validLinks?.map(() => (
          <SelectedVideo
            // isLoading={isUploadingLink}
            key={`item-${video.validLinks[0].id}`}
            vidInfo={{
              duration: secondsToDuration(0),
              id: video.validLinks[0].id,
              link: video.validLinks[0].link,
              title: videoInfo?.title || '',
              type: 'link',
            }}
            remove={removeLink}
            progress={getProgressBarPercentage()}
          />
        ))}

        {/* INSERT YT LINK */}
        {/* CHANGE 1 INTO MAXIMUM_UPLOADS VARTABLE FROM CONSTANT FILE IF YOU WANT TO CHANGE TO MULTIPLE UPLOADS */}
        {video.validLinks.length !== (multipleFiles ? MAXIMUM_UPLOADS : 1) && (
          <div className="w-full relative mb-2">
            <Link
              width={14}
              height={14}
              className="absolute stroke-[#697586] top-1/2 left-3 -translate-y-1/2"
            />
            <Input
              disabled={isLoadingLinkMetaData}
              id="input-text-for-link"
              name="uploadLink"
              type="text"
              className={cn(
                'w-full pl-10 pr-6 py-5',
                isLoadingLinkMetaData && 'pointer-events-none',
              )}
              placeholder={modalLang.uploadVideo.placeholder}
            />
            {isLoadingLinkMetaData && (
              <AnimatedLoader
                className="!me-0 absolute top-1/2 right-2 -translate-y-1/2"
                color="black"
              />
            )}

            {!isLoadingLinkMetaData && (
              <CircledClose
                onClick={resetHandler}
                className={`w-4 fill-[#697586] absolute top-1/2 right-2 -translate-y-1/2 ${
                  !formRef.current?.uploadLink?.value?.length && 'invisible'
                }`}
              />
            )}
          </div>
        )}

        {!!video.error.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {video.error}
          </BodyText>
        )}

        {!!video.isOnLimit.length && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {video.isOnLimit}
          </BodyText>
        )}

        {video.exist && (
          <BodyText level={5} className="text-red-500 my-2 font-bold">
            {modalLang.uploadVideo.err.link.exist}
          </BodyText>
        )}

        {isLoadingLinkMetaData && (
          <BodyText level={5} className="text-slate-400 my-2 font-bold">
            Verifying Link
          </BodyText>
        )}

        {(!!video.validLinks.length || !!video.url.length) && (
          <Button
            autoFocus
            id="video-upload-btn-link"
            className="w-full"
            type="submit"
            loading={
              isLoading ||
              ((dlpMessage as any) &&
                (dlpMessage as any).stage &&
                (dlpMessage as any).stage !== 'done')
            }
            disabled={
              isLoading ||
              isProcessing ||
              ((dlpMessage as any) &&
                (dlpMessage as any).stage &&
                (dlpMessage as any).stage !== 'done') ||
              !!video.error.length
            }
          >
            {/* {isLoading
              ? `${downloadMessage.status} ${downloadMessage.download_percent}%`
              : modalLang.uploadVideo.btn} */}
            {modalLang.uploadVideo.btn}
          </Button>
        )}
      </div>
    </form>
  );
};

export default FromLink;
