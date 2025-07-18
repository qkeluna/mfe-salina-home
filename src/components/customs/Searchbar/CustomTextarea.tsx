/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { Navigation } from '@/assets/icons';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useUrlValidator } from '@/hooks/useUrlValidator';
import { hasLink, isDLPLinkOnHold } from '@/lib/helpers/hasLink';
import { homeLang } from '@/lib/lang/homeLang';
import { modalLang } from '@/lib/lang/modalLang';
import { IMessages } from '@/lib/typings/IAgentChatThread';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { CheckCircle2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import MicButton from '../Mic/MicButton';
import BodyText from '../Typography/BodyText';

interface Props {
  placeholder?: string;
  isAgentChat?: boolean;
  setMessages?: React.Dispatch<React.SetStateAction<IMessages[]>>;
  handleChat?: (text?: string) => void;
  isEditMode?: boolean;
  isDisabled?: boolean;
  isBotTyping?: boolean;
  // refetch?: () => void;
  agentStatus?: string;
  setClientHeight?: (height: number) => void;
  selectedProject?: {
    id: string;
    title: string;
  } | null;
}

const CustomTextArea = ({
  placeholder,
  isAgentChat,
  setMessages,
  handleChat,
  isEditMode,
  isDisabled,
  isBotTyping,
  // refetch,
  agentStatus,
  setClientHeight,
  selectedProject,
}: Props) => {
  // const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { logsParameter: geoInfo } = useLogStore();
  const { fileList, setCurrentFileId, setMultipleFileId } = useFileStore();
  const { setCurrentRoomId, currentRoomId } = useChatroomStore();
  const { setIsUploadingFile } = useChatStore(['setIsUploadingFile']);
  const {
    setSearchPopoverOpen,
    setSelectedPlatform,
    setIsFileUploadLoading,
    setShowFilesSidebar,
    selectedSearchSource,
    generateImage,
    selectedModelObject,
  } = useMainStore([
    'setSearchPopoverOpen',
    'setSelectedPlatform',
    'setIsFileUploadLoading',
    'setShowFilesSidebar',
    'selectedSearchSource',
    'generateImage',
    'selectedModelObject',
  ]);
  // const { isChatBotBuilderCreated } = useChatBotBuilderStore();
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  // const { clearContext } = useContextClearService();
  // const { messageId } = useChatStore(['messageId']);
  // const threadId = searchParams.get('thread');
  const fileName = searchParams.get('file');
  // const { theme } = useTheme();

  const { upload } = bebotUploadService();
  const { setUploadToApp } = useUploadStore();
  const { createChatRoom } = bebotChatroomService();
  const { mutateAsync: uploadMutation, isLoading } = useMutation(upload);
  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

  const [query, setQuery] = useState('');

  const isQueryHasLink = hasLink(query);
  const isLinkOnHold = isDLPLinkOnHold(query);

  const {
    result,
    isLoadingLinkMetaData,
    isSuccess,
    isValidationSuccess,
    reset,
  } = useUrlValidator();

  // const queryClient = useQueryClient();

  // const { mutateAsync: clearContextMutation, isLoading: isClearingContext } =
  //   useMutation(clearContext);

  const {
    // isAudioRecording,
    // isSTTLoading,
    transcription,
    // handleRecord,
    // handleStopRecord,
    setTranscription,
  } = useAudioRecorder();

  // const handleClearContext = (payload: IContextClearRequestPayload) => {
  //   clearContextMutation(payload, {
  //     onSuccess: () => {
  //       queryClient.invalidateQueries(['message_thread']);
  //       if (refetch) {
  //         refetch();
  //       }
  //     },
  //     onError: (error: any) => {
  //       toast({
  //         variant: 'destructive',
  //         title: toastLang.error,
  //         description: error.response?.data.message || errorLang.tryAgain,
  //       });
  //     },
  //   });
  // };

  const handleCreateChatroom = async (url?: string) => {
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

      setSelectedPlatform('salina');
      if (url) {
        setIsUploadingFile(true);

        navigate(`${MAIN_ROUTES.CHAT}?rid=${response.data}`, {
          state: { link: url, type: 'link' },
          replace: true,
        });

        const videoLink: UploadedFileProps = {
          type: 'link',
          title: url,
          duration: '',
          id: Math.random() * 9999,
          link: url,
        };

        setUploadToApp({
          UploadedFiles: [videoLink],
          currentChatRoomId: response.data,
        });
      } else {
        const baseUrl = `${MAIN_ROUTES.CHAT}?search=true&rid=${response.data}`;
        sessionStorage.setItem('query', query);

        window.location.href = `${
          window.location.origin
        }${baseUrl}${selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''}${generateImage ? `&mode=image` : ''}`;
      }
    } catch (e) {
      console.error(e);
    }
  };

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

      if (response.data.files.length > 1) {
        const fileIds = response.data.files.map((f) => f.file_id);
        const fileIdsString = `[${fileIds.join(', ')}]`;
        setMultipleFileId(fileIdsString);
      }
      setCurrentFileId(response.data.files[0].file_id);
      setCurrentRoomId(response.data.chat_room_id);
      setSelectedPlatform('bebot');
      setShowFilesSidebar(false);
      setIsFileUploadLoading(false);

      if (query !== '') {
        // window.location.href = `${window.location.origin}${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
        //   response.data.files[0].file_name,
        // )}&query=${encodeURIComponent(query)}&rid=${response.data.chat_room_id}`;

        sessionStorage.setItem('query', query);

        window.location.href = `${window.location.origin}${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
          response.data.files[0].file_name,
        )}&rid=${response.data.chat_room_id}`;
      } else {
        window.location.href = `${window.location.origin}${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
          response.data.files[0].file_name,
        )}&rid=${response.data.chat_room_id}`;

        // local testing
        // window.location.href = `http://localhost:3001/chats/chat?file=${encodeURIComponent(
        //   response.data.files[0].file_name,
        // )}&rid=${response.data.chat_room_id}`;
      }
    } catch (error) {
      console.error(error);
    }
  };

  const sendMessage = () => {
    if ((query.trim() === '' && fileList.length === 0) || isCreatingChatroom) {
      return;
    }
    if (isAgentChat && setMessages && handleChat && isEditMode) {
      setMessages((prev) => [
        ...prev,
        {
          _id: prev.length.toString(),
          chat_thread_id: {
            _id: '',
            agent: {
              _id: '',
              agent_name: '',
              agent_description: '',
            },
            user_id: '',
            date_created: '',
            date_updated: null,
          },
          role: 'user',
          content: query,
          suggested_replies: [],
          date_created: '',
          date_updated: '',
          is_context_cleared: false,
          feedback: false,
          files: {
            file_name: '',
            file_size: '',
          },
          is_pinned: false,
        },
      ]);
      setSelectedPlatform('bebot');
      handleChat(query);
    } else if (fileList.length > 0 || fileName) {
      setVideoLink('');
      setIsFileUploadLoading(true);
      handleUpload(fileList);
    } else if (
      query.trim() !== '' &&
      !isAgentChat &&
      (fileList.length === 0 || !fileName)
    ) {
      setVideoLink('');
      if (currentRoomId) {
        setCurrentRoomId(undefined);
      }
      if (isLinkOnHold) {
        return;
      }
      if (
        !isSuccess &&
        isValidationSuccess &&
        isQueryHasLink.url !== '' &&
        query !== '' &&
        !isLoadingLinkMetaData
      ) {
        return;
      }

      setVideoLink('');
      setSelectedPlatform('bebot');
      handleCreateChatroom();
    }
    setSearchPopoverOpen(false);
    setQuery('');
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      const maxHeight = 130; // Maximum height in pixels
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > maxHeight ? 'auto' : 'hidden';

      if (setClientHeight) {
        if (textareaRef.current.clientHeight > 52 && query !== '') {
          setClientHeight(newHeight - 60); // Call the function to update height
        } else {
          setClientHeight(0);
        }
      }
    }
  };

  useEffect(() => {
    autoResizeTextarea();
  }, [query]);

  useEffect(() => {
    if (transcription) {
      setQuery((prevQuery) => `${prevQuery} ${transcription}`);
      setTranscription('');
    }
  }, [transcription]);

  useEffect(() => {
    if (isSuccess && isValidationSuccess) {
      setTimeout(() => {
        sendMessage();
      }, 500);
    }
  }, [isSuccess, isValidationSuccess]);

  return (
    <div className="flex flex-col justify-start mb-1 bg-input-custom-textarea border-t border-x border-stroke-main rounded-lg">
      <div
        className={`${
          isAgentChat ? 'w-full' : 'w-full'
        } relative flex items-center justify-center mt-3`}
      >
        <textarea
          id="query-area-home"
          ref={textareaRef}
          maxLength={54000}
          tabIndex={0}
          rows={1}
          placeholder={placeholder || homeLang.placeholders.searchBar}
          className="p-[10px] pl-4 pr-[95px] text-start w-full max-h-[130px] min-h-[55px] m-0 resize-none text-sm leading-[22px] text-text-paragraph placeholder-placeholder-main border-b border-stroke-main rounded-b-lg focus:ring-0 focus-visible:ring-0 scrollbar bg-input-custom-textarea"
          style={{
            overflowX: 'hidden',
            fontFamily: 'Inter',
            outlineWidth: '0px',
          }}
          spellCheck="false"
          autoComplete="off"
          autoCorrect="off"
          autoSave="off"
          autoCapitalize="off"
          onChange={(e) => {
            setQuery(e.target.value);
            if (isValidationSuccess) {
              reset();
            }
          }}
          value={query}
          onKeyDown={async (e) => {
            if (e.shiftKey && e.key === 'Enter') {
              setQuery(`${query}`);
            }
            if (
              e.key === 'Enter' &&
              !isBotTyping &&
              !e.ctrlKey &&
              !e.altKey &&
              !e.shiftKey
            ) {
              e.preventDefault();
              if (
                isLoadingLinkMetaData ||
                isValidationSuccess ||
                isCreatingChatroom ||
                isLoading
              )
                return;
              sendMessage();
            }
          }}
          disabled={
            isLoadingLinkMetaData ||
            (isSuccess && isValidationSuccess && !result?.is_live) ||
            (isAgentChat && agentStatus !== 'Success')
          }
        />
        {isLoadingLinkMetaData && query && (
          <AnimatedLoader className="absolute right-14 text-text-paragraph" />
        )}
        {isSuccess && isValidationSuccess && !result?.is_live && query && (
          <CheckCircle2Icon className="absolute right-14 fill-[#32D291] stroke-background-main" />
        )}

        <div>
          <MicButton
            id="mic-button-home"
            loaderClassName="absolute bg-[#F4F4F5] pointer-events-none right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.95rem] p-1 md:p-2 rounded-full transition duration-200"
            stopClassName="absolute bg-red-500 hover:bg-red-700 right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.95rem] p-1 md:p-2 rounded-full transition duration-200"
            playClassName="absolute bg-placeholder-dark opacity-20 hover:opacity-100 right-[3.25rem] md:right-14 border-0 bottom-3 md:bottom-[0.95rem] p-1 md:p-2 rounded-full transition duration-200"
            height={24}
            width={24}
            // stopOnClick={handleStopRecord}
            // playOnClick={handleRecord}
            // isRecording={isAudioRecording}
            // isLoading={isSTTLoading}
            isDisabled={
              isLoading ||
              !!isDisabled ||
              isBotTyping ||
              isCreatingChatroom ||
              (isAgentChat && agentStatus !== 'Success')
            }
          />

          <button
            type="button"
            onClick={sendMessage}
            disabled={
              isLoading ||
              !!isDisabled ||
              isBotTyping ||
              isLoadingLinkMetaData ||
              isCreatingChatroom ||
              (isSuccess && isValidationSuccess && !result?.is_live) ||
              (isAgentChat && agentStatus !== 'Success')
            }
            className={cn(
              'absolute bottom-3 p-0 rounded-full size-10 right-3 md:bottom-[0.95rem] md:p-2 bg-placeholder-dark opacity-20 hover:opacity-100 transition duration-200',
            )}
          >
            {isLoading ? (
              <AnimatedLoader
                className="max-md:h-[24px] max-md:w-[24px] text-text-paragraph"
                width="16"
                height="16"
              />
            ) : (
              <Navigation className="text-white max-md:size-[32px]" />
            )}
          </button>
          {/* 
          <button
            data-testid="send-button-home-test"
            id="send-button-home"
            className={cn(
              // 'absolute bottom-3 p-0 rounded-full size-10 md:bottom-[0.95rem] md:p-2 duration-200 transition bg-placeholder-dark/20 hover:bg-icon-main right-3 border-0',
              'absolute bg-red-500',
              (isLoading ||
                (fileList.length === 0 && query.trim() === '') ||
                isCreatingChatroom ||
                isBotTyping ||
                isDisabled ||
                isLoadingLinkMetaData ||
                (isSuccess && isValidationSuccess && !result?.is_live) ||
                (isAgentChat && agentStatus !== 'Success')) &&
                'bg-placeholder-dark/20',
              pathname.includes('/home') && 'p-1 bottom-3',
            )}
            type="button"
            disabled={
              isLoading ||
              !!isDisabled ||
              isBotTyping ||
              isLoadingLinkMetaData ||
              isCreatingChatroom ||
              (isSuccess && isValidationSuccess && !result?.is_live) ||
              (isAgentChat && agentStatus !== 'Success')
            }
            onClick={() => {
              if (isQueryHasLink.hasLink) {
                getVideoMetadata(isQueryHasLink.url || '');
              } else {
                sendMessage();
              }
            }}
          >
            {isLoading ? (
              <AnimatedLoader
                className="max-md:h-[24px] max-md:w-[24px] text-text-paragraph"
                width="16"
                height="16"
              />
            ) : (
              <Navigation className="text-white size-5" />
            )}
          </button> */}
        </div>
      </div>
      {(isLinkOnHold ||
        (!isSuccess &&
          isValidationSuccess &&
          isQueryHasLink.url !== '' &&
          query !== '' &&
          !isLoadingLinkMetaData &&
          !result?.is_live) ||
        (isSuccess &&
          result?.is_live &&
          query !== '' &&
          isQueryHasLink.url !== '' &&
          isValidationSuccess)) && (
        <BodyText level={5} className="my-2 font-bold text-red-500">
          {modalLang.uploadVideo.err.link.url}
        </BodyText>
      )}
    </div>
  );
};

export default CustomTextArea;
