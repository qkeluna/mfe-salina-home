import { DeleteOutlined } from '@/assets/icons';
import ShareWithAi from '@/assets/icons/CopyWithAi';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import { Register } from '@/pages/auths';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useEffect, useState } from 'react';
import { AiOutlineShareAlt } from 'react-icons/ai';
// import { useQueryClient } from 'react-query';
import { useLocation } from 'react-router-dom';
import { TooltipWrapper } from '../../Wrappers';

interface Props {
  className?: string;
  chatId: string;
  //   isAssistant?: boolean;
  innerText?: string;
  //   feedback?: boolean | null;
  refetch?: () => void;
  welcomeMessage?: boolean;
}

const ChatActions = ({
  className,
  chatId,
  innerText,
  refetch,
  welcomeMessage,
}: Props) => {
  const { handleBuboyDeleteChat } = useChatHooks();
  const { selectedChatIds } = useChatroomStore();
  // const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const location = useLocation();

  const { setShare, share, setModalConfig } = useMainStore([
    'setShare',
    'share',
    'setModalConfig',
  ]);

  const [isLoading, setIsLoading] = useState(false);

  const handleDeleteChat = async () => {
    setIsLoading(true);
    try {
      if (!user.is_user_verified) {
        setModalConfig({
          modalOpen: true,
          modalChildren: <Register />,
          modalClass: 'w-[min(90%,26rem)] overflow',
        });
      } else {
        await handleBuboyDeleteChat({
          _id: chatId,
        });
        // queryClient.invalidateQueries('message_thread');
        if (refetch) {
          await refetch();
        }

        toast({
          variant: 'success',
          title: 'Message deleted',
          description: 'The message has been successfully deleted.',
        });
      }
    } catch (error) {
      console.warn(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setShare({ ...share, isShareMode: false });
  }, [location]);

  return (
    <div className={`flex ${className} mt-4 gap-2`} key={chatId}>
      <TooltipWrapper side="bottom" content="Share">
        <Button
          id="share-button-agent"
          variant="ghost"
          className="flex h-5 w-5 items-center justify-center p-0 hover:bg-stroke-main"
          onClick={() => {
            if (!user.is_user_verified) {
              setModalConfig({
                modalOpen: true,
                modalChildren: <Register />,
                modalClass: 'w-[min(90%,26rem)] overflow',
              });
            } else {
              setShare({ ...share, isShareMode: !share.isShareMode });
            }
          }}
        >
          <AiOutlineShareAlt className="text-base text-icon-main" />
        </Button>
      </TooltipWrapper>

      <TooltipWrapper side="bottom" content="Copy">
        <Button
          id="share-ai-button-agent"
          variant="ghost"
          className="flex h-5 w-5 items-center justify-center p-0 hover:bg-stroke-main"
          onClick={() => copyText(innerText || '')}
        >
          <ShareWithAi className="size-4 text-base text-icon-main" />
        </Button>
      </TooltipWrapper>

      <TooltipWrapper side="bottom" content="Delete">
        {!welcomeMessage && (
          <Button
            id="delete-button-agent"
            variant="ghost"
            className="flex h-5 w-5 items-center justify-center p-0 hover:bg-stroke-main"
            onClick={handleDeleteChat}
            disabled={isLoading || selectedChatIds.length > 0}
          >
            <DeleteOutlined className="size-4 text-base text-icon-main" />
          </Button>
        )}
      </TooltipWrapper>
    </div>
  );
};

export default ChatActions;
