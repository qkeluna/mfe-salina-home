/* eslint-disable @typescript-eslint/no-redeclare */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { DeleteOutlined } from '@/assets/icons';
import ClockIcon from '@/assets/icons/ClockIcon';
import CopyWithAi from '@/assets/icons/CopyWithAi';
import PencilOutlined from '@/assets/icons/PencilOutlined';
import StarFilledIcon from '@/assets/icons/StarFilledIcon';
import { Button } from '@/components/ui';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { messageThreadService } from '@/dataServices/buboy/messageThread';
import useChatHooks from '@/hooks/useChatHooks';
import { copyText } from '@/lib/helpers/copyText';
import {
  IMessageDeletePayload,
  IMessages,
} from '@/lib/typings/IAgentChatThread';
import { cn, formatTimeAgoCompact } from '@/lib/utils';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useState } from 'react';
import { FaCheck } from 'react-icons/fa6';
import { useMutation, useQueryClient } from 'react-query';
import { Flex, TooltipWrapper } from '../../Wrappers';
import PasteToChatModal from './PasteToChatModal';

interface Props {
  chat: IMessages;
  onClickEditButton: () => void;
  refetch?: () => void;
  cardContent: string;
}

const InstructChatCardHeader = ({
  chat,
  onClickEditButton,
  refetch,
  cardContent,
}: Props) => {
  const { isEditClicked, setIsEditClicked } = useInstructBotStore();
  const { handleBuboyUpdateChat } = useChatHooks();
  const { deleteMessage } = messageThreadService();
  const queryClient = useQueryClient();
  const { mutateAsync: mutateDeleteBuboyChat } = useMutation(deleteMessage);

  const [isDeleteLoading, setIsDeleteLoading] = useState(false);

  const handleBuboyDeleteChat = async (payload: IMessageDeletePayload) => {
    setIsDeleteLoading(true);
    try {
      await mutateDeleteBuboyChat(payload);
      queryClient.invalidateQueries(['message_thread']);
      if (refetch) {
        await refetch();
        setIsDeleteLoading(false);
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  };

  const pinChatOnClick = () => {
    const payload = {
      _id: chat.id || chat._id,
      feedback: chat.feedback,
      is_pinned: !chat.is_pinned,
    };
    handleBuboyUpdateChat(payload);
  };

  const onClickEdit = () => {
    onClickEditButton();
    setIsEditClicked(!isEditClicked);
  };

  return (
    <Flex variant="betweenCentered">
      <Flex
        variant="startCentered"
        className="h-full gap-2 text-text-paragraph"
      >
        <HoverCard openDelay={300}>
          <HoverCardTrigger asChild>
            <span className="cursor-pointer">
              <ClockIcon className="w-4" />
            </span>
          </HoverCardTrigger>
          <HoverCardContent
            className="flex w-fit px-2 py-1 lg:hidden"
            align="center"
          >
            <p>{formatTimeAgoCompact(chat.date_created)}</p>
          </HoverCardContent>
        </HoverCard>

        <p className="hidden text-sm lg:flex">
          {formatTimeAgoCompact(chat.date_created)}
        </p>
      </Flex>
      <Flex variant="endCentered">
        <PasteToChatModal content={chat.content!} />
        <TooltipWrapper content={isEditClicked ? 'Save' : 'Edit'} side="bottom">
          <Button
            id="edit-button-instruct"
            onClick={onClickEdit}
            variant="ghost"
            className="rounded-full px-2.5 py-0 hover:bg-hover-main"
            disabled={
              (cardContent === '' && isEditClicked) || cardContent.trim() === ''
            }
            icon={
              isEditClicked ? (
                <FaCheck className="h-4 w-4 text-text-paragraph" />
              ) : (
                <PencilOutlined className="h-4 w-4 text-text-paragraph" />
              )
            }
          />
        </TooltipWrapper>

        <TooltipWrapper content="Copy" side="bottom">
          <Button
            id="copy-button-instruct"
            onClick={() => copyText(chat.content!)}
            variant="ghost"
            className="rounded-full px-2.5 py-0 hover:bg-hover-main"
            icon={<CopyWithAi className="h-4 w-4 text-text-paragraph" />}
          />
        </TooltipWrapper>

        <TooltipWrapper content="Pin" side="bottom">
          <span
            className="flex w-[27px] cursor-pointer justify-center"
            onClick={pinChatOnClick}
          >
            <StarFilledIcon
              className={cn(
                'w-[25px] fill-gray-400',
                chat.is_pinned && 'fill-[#F0AD00]',
              )}
            />
          </span>
        </TooltipWrapper>

        <TooltipWrapper content="Delete" side="bottom">
          <Button
            id="delete-button-instruct"
            onClick={() => {
              handleBuboyDeleteChat({ _id: chat.id || chat._id });
            }}
            disabled={isDeleteLoading}
            variant="ghost"
            className="rounded-full px-2.5 py-0 hover:bg-hover-main"
            icon={<DeleteOutlined className="h-4 w-4 text-text-paragraph" />}
          />
        </TooltipWrapper>
      </Flex>
    </Flex>
  );
};

export default InstructChatCardHeader;
