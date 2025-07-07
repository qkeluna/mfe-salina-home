/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable prefer-destructuring */
/* eslint-disable jsx-a11y/label-has-associated-control */
import Upload from '@/assets/icons/Upload';
import { Button } from '@/components/ui';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CONFIG } from '@/config/config';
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
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { CaretRightIcon } from '@radix-ui/react-icons';
import sign from 'jwt-encode';
import { ChangeEvent, useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation } from 'react-router-dom';
import CreateProjectModal from '../Project/CreateProjectModal';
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
  uploadFrom?: '/chat';
}

interface ProjectOption {
  id: string;
  title: string;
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
  const { resetState, setUploadToApp, isVerifyingLink, setFileUploadError } =
    useUploadStore();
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

  const [files, setFiles] = useState<Array<UploadedFileProps>>([]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [dragging] = useState<boolean>(false);

  const location = useLocation();
  const { pathname } = location;
  const isInMyFiles = pathname === '/files';
  const isInHome = pathname.includes('/home');

  const [selectedProject, setSelectedProject] = useState<string>('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [lastSelectedProject, setLastSelectedProject] = useState<string>('');

  const projectOptions: ProjectOption[] = [
    { id: 'Salina', title: 'Salina' },
    { id: 'gen-ai', title: 'Gen AI Solutions Architecture' },
    { id: 'scoup', title: 'SCOUP' },
    { id: 'prompt-eng', title: 'Prompt Engineering' },
  ];

  const handleUpload = async (file: File[]) => {
    try {
      const response = await uploadMutation({
        file_upload: file,
        platform: 'unified',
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

      window.location.href = `${window.location.origin}${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${response.data.files[0].file_id}&rid=${roomId}`;
      closeModal();
      setVideoLink('');

      // commented because response already returns a chat room id that will be used for our redirect

      // const payload = {
      //   file_id: response.data.files[0].file_id,
      // };

      // try {
      //   const chatroomResponse = await createChatroomMutation({
      //     ...payload,
      //     platform: 'unified',
      //   });

      //   const roomId = chatroomResponse.data;

      //   setCurrentRoomId(roomId);
      //   setIsUploadingFile(true);
      //   setUploadToApp({
      //     UploadedFiles: files,
      //   });
      //   // navigate(
      //   //   `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${response.files[0].file_id}&rid=${roomId}`,
      //   //   {
      //   //     replace: true,
      //   //     // state: { prevPath: pathname, prevPathName: pathname },
      //   //   },
      //   // );
      //   window.location.href = `${window.location.origin}${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${response.data.files[0].file_id}&rid=${roomId}`;
      //   closeModal();
      //   setVideoLink('');
      // } catch (err) {
      //   const errorMessage = extractServerErrorMessage(err);
      //   setFileUploadError(
      //     errorMessage.message || 'Failed to upload file. Please try again.',
      //   );
      //   setIsUploadingFile(false);
      //   setLoading(false);
      //   setFiles([]);

      //   console.error(err);
      // }
    } catch (err) {
      const errorMessage = extractServerErrorMessage(err);
      setFileUploadError(
        errorMessage.message || 'Failed to upload file. Please try again.',
      );
      setIsUploadingFile(false);
      setLoading(false);
      setFiles([]);

      console.error(err);
    }
  };

  // const handleCreateChatroom = () => {
  //   createChatroomMutation(
  //     { is_ai_search: true },
  //     {
  //       onSuccess: (response: ICreateChatRoomResponsePayload) => {
  //         setSelectedPlatform('salina');
  //         setCurrentRoomId(response.data);
  //         if (files[0].type === 'video') {
  //           closeModal();
  //           navigate(`/chat?rid=${response.data}`, {
  //             state: { file: files[0].file, type: 'video' },
  //             replace: true,
  //           });
  //           setUploadToApp({
  //             UploadedFiles: files,
  //             currentChatRoomId: response.data,
  //           });
  //         }
  //         if (files[0].type === 'file') {
  //           if (isInHome && canUploadDocuments) {
  //             handleUpload([files[0].file]);
  //           }
  //         }
  //         // navigate(
  //         //   `${MAIN_ROUTES.CHAT}?query=${query}&search=true&rid=${response.chat_room_id}`,
  //         // );
  //         // setSearchParams({
  //         //   query: query || '',
  //         //   search: 'true',
  //         //   rid: response.chat_room_id,
  //         // });
  //         // setIsSuggestReply(false);
  //         // setCurrentRoomId(response.chat_room_id);
  //         // queryClient.invalidateQueries(['chatrooms']);
  //       },
  //       onError: (err: any) => {
  //         console.error(err);
  //       },
  //     },
  //   );
  // };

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

    // if (videoFileTypeChecker(file.name) && canUploadVideos) {
    //   handleVideoFileUpload(file);
    //   setError('');
    //   return;
    // }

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

  // const handleVideoFileUpload = (file: any) => {
  //   // if (!videoFileTypeChecker(file.name)) {
  //   //   setError(modalLang.uploadVideo.err.upload.fileType);
  //   //   return;
  //   // }

  //   // const isAlreadyUploaded = files.filter(
  //   //   (uploaded: IVid) => uploaded.title === file.name,
  //   // ).length;

  //   // if (isAlreadyUploaded)
  //   //   return setError(modalLang.uploadVideo.err.upload.exist);

  //   if (
  //     file.name.includes('.flv') ||
  //     file.name.includes('.avi') ||
  //     file.name.includes('.wmv')
  //   ) {
  //     const newVid: UploadedFileProps = {
  //       title: file.name,
  //       id: Math.random() * 999,
  //       blobLink: '',
  //       duration: '',
  //       type: 'video',
  //       file,
  //     };

  //     if (isInMyFiles || isInHomeCard) {
  //       newVid.to_be_summarized = true;
  //     }

  //     // setFiles([newVid]);
  //     // * uncomment the bottom line and comment the top line if you want to
  //     // * make multiple upload.
  //     setFiles((prev) => [...prev, newVid]);
  //     return;
  //   }

  //   const videoUrl = URL.createObjectURL(file);

  //   const video = document.createElement('video');
  //   video.src = videoUrl;

  //   video.onloadedmetadata = () => {
  //     const duration = video.duration;

  //     if (video.duration < MINIMUM_DURATION) {
  //       return setError(modalLang.uploadVideo.err.upload.duration);
  //     }

  //     const newVid: UploadedFileProps = {
  //       title: file.name,
  //       id: Math.random() * 999,
  //       blobLink: videoUrl,
  //       duration: secondsToDuration(duration),
  //       file,
  //       type: 'video',
  //     };

  //     if (isInMyFiles || isInHomeCard) {
  //       newVid.to_be_summarized = true;
  //     }

  //     // setFiles([newVid]);
  //     // * uncomment the bottom line and comment the top line if you want to
  //     // * make multiple upload.
  //     setFiles((prev) => [...prev, newVid]);
  //   };
  // };

  // const dropHandler = (e: any) => {
  //   e.preventDefault();
  //   const filesFromDrop = Array.from(e.dataTransfer.files);
  //   // filesFromDrop.map((file: any) => handleVideoFileUpload(file));

  //   filesFromDrop
  //     .slice(0, multipleFiles ? MAXIMUM_UPLOADS : 1)
  //     .map((file: any) => uploadChecker(file));
  // };

  // const dragOver = (e: DragEvent<HTMLDivElement>, isOver: boolean) => {
  //   e.preventDefault();
  //   setDragging(isOver);
  // };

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
    // setDownloadInProgress(true);
    setShowPip(false);

    setSelectedSearchSource(undefined);
    setIsVideoPlaying(false);
    // setVideoPlayer({
    //   ...videoPlayer,
    //   videoIsPlaying: false,
    // });

    if (isInHome && !isInHomeCard) {
      setBotResponse({ isDone: false });
      setIsVideoAttaching(true);
      setIsUploadingFile(true);
      setVideoLink('');

      if (files[0].type === 'file' && canUploadDocuments && !selectedAgent) {
        handleUpload([files[0].file]);
      }
    }

    if (isInHomeCard) {
      if (files[0].type === 'link') return;

      // uploadVideoFile(files[0].file);
      setUploadToApp({ UploadedFiles: files });
      closeModal();
      setOpenUploadVideoModal(true);
      setIsUploadingFile(true);
    }

    // * asd go to fileUpload tsx
    // console.log(files);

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

      // console.log(files);
      setSelectedPlatform('salina');
      // uploadVideoFile(files[0].file);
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

  return (
    <form onSubmit={submitHandler}>
      <label className={cn('', isVerifyingLink && 'pointer-events-none')}>
        <div
          id="from-computer-div"
          className={cn(
            'w-full mb-2 cursor-pointer rounded-lg border p-4 transition-colors hover:border-primary-500 border-stroke-card group',
            dragging && 'border-primary-500',
            uploadFrom === '/chat' && 'p-1',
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

            // if (window.location.origin.includes('ai-dev.salina.app')) {
            //   window.location.href = `https://ai-dev.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('localhost')) {
            //   window.location.href = `http://localhost:5173/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('staging')) {
            //   window.location.href = `https://ai-staging.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // } else if (window.location.origin.includes('beta')) {
            //   window.location.href = `https://ai-beta.salina.app/transcoder?token=${sign({ access_token: user.token }, CONFIG.ACCESS_SECRET)}${pathname === '/chat' ? `&from=chat&rid=${currentRoomId}` : ''}`;
            // }
          }}
          // onDragOver={(e) => dragOver(e, true)}
          // onDragLeave={(e) => dragOver(e, false)}
          // onDrop={dropHandler}
        >
          <Flex variant="startCentered" className="w-full gap-2">
            <Upload
              className={cn(
                'w-[5rem] [&>path]:fill-icon-main',
                uploadFrom === '/chat' && '[&>path]:fill-primary-500',
              )} // [&>path]:fill-primary-500
            />
            <div>
              <p className="text-base font-semibold text-text-paragraph">
                {uploadFrom === '/chat'
                  ? 'Supported Files'
                  : 'From your local device'}
              </p>
              <p className="text-sm uppercase text-placeholder-main">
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
            // {...(canUploadVideos &&
            //   canUploadDocuments && {
            //     accept:
            //       'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain',
            //   })}
            {...(canUploadDocuments && {
              accept:
                'application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain',
            })}
            // {...(canUploadVideos && {
            //   accept:
            //     'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv',
            // })}
            accept={acceptedInputFiles()}
            multiple={multipleFiles}
            onChange={changeEvent}
            hidden
            value=""
          />
        </div>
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

      {/* Use a Project */}
      {files.length > 0 && (
        <div className="flex flex-col gap-2 mb-2">
          <p className="text-sm text-text-paragraph">Use a Project</p>
          <Select value={selectedProject} onValueChange={handleProjectSelect}>
            <SelectTrigger className="w-[240px] mb-2">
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
                className="border-t border-stroke-main mt-1 pt-1"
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

      {!!files.length && (
        <Button
          autoFocus
          id="video-upload-btn-video-file"
          disabled={
            // (!!error.length &&
            //   error === modalLang.uploadVideo.err.upload.exist) ||
            loading
          }
          className="w-full"
          type="submit"
          loading={loading}
        >
          {modalLang.uploadVideo.btn}
        </Button>
      )}
    </form>
  );
};

export default FromComputer;
