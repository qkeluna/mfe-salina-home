/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import defaultAvatar from '@/assets/defaultAvatar.png';
import { Button } from '@/components/ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { toast } from '@/components/ui/use-toast';
import { agentServices } from '@/dataServices/buboy/agentServices';
import useChatHooks from '@/hooks/useChatHooks';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { abbreviateNumber } from '@/lib/helpers/numberFormat';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IAddAgentRequestPayload } from '@/lib/typings/IAgentShare';
import { cn } from '@/lib/utils';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { MinusCircledIcon, PlusCircledIcon } from '@radix-ui/react-icons';
import { Rocket, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { LuUser2 } from 'react-icons/lu';
import { useMutation } from 'react-query';
import Heading from '../Typography/Heading';
import SubHeading from '../Typography/SubHeading';
import { Flex, TooltipWrapper } from '../Wrappers';
import BotModal from './BotModal';

interface Items extends IAgent {
  icon: React.ReactNode;
  title: string;
  description: string;
  missions: number;
  likes: number;
}

interface Props {
  onClick?: () => void;
  className?: string;
  items: Items;
  refetch?: () => void;
}

const PopularAgentCard = ({ onClick, className, items, refetch }: Props) => {
  const { user } = useAuthStore();
  const { salinaToken } = useAuthStore.getState();
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { handleClickView } = useChatHooks();
  const { addAgent, getAgentsList } = agentServices();
  const { chat, setChat, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'setBuboyResponse',
  ]);
  const { setSelectedAgent } = useAgentListStore(['setSelectedAgent']);

  const [isCheckingList, setIsCheckingList] = useState(false);
  const [inMyAgents, setInMyAgents] = useState<boolean | undefined>(undefined);

  const { mutateAsync: addAgentMutation } = useMutation(addAgent);

  const checkAgentsList = async () => {
    try {
      const response = await getAgentsList({
        agent_id: items._id,
        user_id: user._id,
      });

      setInMyAgents(response.is_added);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCheckingList(false);
    }
  };

  const handleAddAgentToList = async (payload: IAddAgentRequestPayload) => {
    try {
      setIsCheckingList(true);
      await addAgentMutation(payload);
      const action = payload.method === 'add' ? 'added' : 'removed';
      toast({
        variant: 'success',
        title: 'Success',
        description: `Agent ${action} successfully!`,
      });

      checkAgentsList();

      if (payload.method === 'remove' && !inMyAgents) {
        if (refetch) {
          refetch();
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAgentClicked = () => {
    if (onClick) {
      onClick();

      setModalConfig({
        modalChildren: <BotModal />,
        modalClass: 'w-auto p-8 mx-10 overflow-hidden',
        modalOpen: true,
        onClose: () => {
          setSelectedAgent(undefined);
        },
      });

      setBuboyResponse('');
      setChat({ ...chat, instruchPanelActive: 'result' });
    }
    handleClickView(items._id);
  };

  return (
    <div
      className={cn(
        'flex w-auto cursor-pointer flex-col gap-4 rounded-md bg-card-main p-4 shadow-none duration-500 hover:bg-card-main hover:shadow-lg',
        className,
      )}
      key={items.title.toLowerCase()}
    >
      <Flex variant="betweenCentered">
        <div>
          <Avatar className="h-10 w-10">
            <span className="inner-shadow-avatar">
              <AvatarImage
                src={
                  items.avatar
                    ? `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(items.avatar)}&token=${salinaToken.access_token}`
                    : defaultAvatar
                }
              />
            </span>
            <AvatarFallback className="flex w-full items-center justify-center border border-black/30 bg-white">
              <Icon
                icon="svg-spinners:3-dots-fade"
                className="text-base text-text-paragraph"
              />
            </AvatarFallback>
          </Avatar>
        </div>

        {inMyAgents || items.shared_with?.includes(user._id) ? (
          <Button
            id="remove-agent-button-popular"
            variant="ghost"
            size="icon"
            className={cn(
              'flex items-center justify-center rounded-full bg-gray-200 duration-500 hover:bg-gray-400',
              user?._id === items.user_id && 'hidden',
            )}
            onClick={() =>
              handleAddAgentToList({
                agent_id: [items._id],
                method: 'remove',
              })
            }
            disabled={isCheckingList}
          >
            <MinusCircledIcon className="h-[24px] w-[24px] text-red-500" />
          </Button>
        ) : (
          <Button
            id="add-agent-button-popular"
            variant="ghost"
            size="icon"
            className={cn(
              'flex items-center justify-center rounded-full duration-500 hover:bg-hover-icon',
              user._id === items.user_id && 'hidden',
              items.shared_with?.includes(user._id) && 'hidden',
            )}
            onClick={() =>
              handleAddAgentToList({
                agent_id: [items._id],
                method: 'add',
              })
            }
            disabled={isCheckingList}
          >
            <TooltipWrapper side="bottom" content="Add to list">
              <PlusCircledIcon className="h-[24px] w-[24px] text-text-paragraph" />
            </TooltipWrapper>
          </Button>
        )}
      </Flex>
      <div
        className="flex h-full w-full flex-col items-start justify-start gap-2 bg-red-500/0 pt-2"
        onClick={handleAgentClicked}
      >
        <Heading level={6} className="w-full font-semibold">
          <p title={items.title} className="w-auto truncate">
            {items.title}
          </p>
        </Heading>
        <SubHeading className="line-clamp-2 h-full w-full break-words bg-red-500/0 pb-1 text-xs font-normal">
          <HoverCard>
            <HoverCardTrigger>
              <p className="">{items.description}</p>
            </HoverCardTrigger>
            <HoverCardContent
              align="start"
              className="h-fit max-w-96 bg-tooltip-main px-2 py-1 text-xs font-normal"
            >
              {items.description}
            </HoverCardContent>
          </HoverCard>
        </SubHeading>

        <div className="flex h-full w-full items-center justify-between gap-1 bg-red-500/0">
          <Flex className="w-full gap-3 text-xs font-normal text-placeholder-dark">
            <div className="flex items-end gap-1">
              <Rocket width={15} height={15} />
              <span className="flex text-xs font-medium leading-none">
                {abbreviateNumber(items.agent_total_mission)}
              </span>
            </div>
            <div className="flex items-end gap-1">
              <ThumbsUp width={15} height={15} />
              <span className="text-xs font-medium leading-none">
                {abbreviateNumber(items.agent_total_likes)}
              </span>
            </div>
            <div className="flex items-end gap-1">
              <HoverCard>
                <HoverCardTrigger>
                  <LuUser2 size={15} className="flex-shrink-0" />
                </HoverCardTrigger>
                <HoverCardContent className="h-fit w-fit px-2 py-1 text-xs font-normal">
                  {ellipseText(items.created_by, 40)}
                </HoverCardContent>
              </HoverCard>

              <span className="text-xs font-medium leading-none">
                {ellipseText(items.created_by, 17)}
              </span>
            </div>
          </Flex>

          <div
            className={`${
              items.agent_type === 'chat_bot'
                ? 'bg-[#F1E6FC] text-[#7D29D1] hover:bg-[#F1E6FC]'
                : 'bg-[#E6ECFC] text-[#1462EC] hover:bg-[#E6ECFC]'
            } rounded-md p-2 py-1 text-xs font-normal capitalize`}
          >
            {items.agent_type.split('_')?.[0]}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopularAgentCard;
