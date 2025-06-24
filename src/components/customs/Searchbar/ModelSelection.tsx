import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { getNewImageUrl } from '@/lib/utils';
import { ChatRoomModelSchemaType } from '@/schema/bebot';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AiFillThunderbolt } from 'react-icons/ai';

const ModelSelection = () => {
  const {
    generateImage,
    selectedModel,
    setSelectedModel,
    setSelectedModelObject,
  } = useMainStore([
    'generateImage',
    'selectedModel',
    'setSelectedModel',
    'setSelectedModelObject',
  ]);

  const { getChatModelsQuery } = bebotChatroomService();
  const { data: chatModels } = getChatModelsQuery();

  return (
    <Select
      value={selectedModel}
      defaultValue={chatModels?.[0]?.model}
      onValueChange={(value) => {
        setSelectedModel(value);
        setSelectedModelObject(
          chatModels?.find((item) => item.model === value),
        );
      }}
    >
      <HoverCard openDelay={1} closeDelay={1}>
        <HoverCardTrigger asChild>
          <SelectTrigger
            id="select-model-home"
            className="w-fit h-8 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main"
            disabled={!!generateImage}
          >
            <SelectValue />
          </SelectTrigger>
        </HoverCardTrigger>
        <HoverCardContent className="w-fit py-1 px-2" align="center">
          <p>Select Model</p>
        </HoverCardContent>
      </HoverCard>

      <SelectContent className="">
        <SelectGroup className="group">
          <SelectLabel>Select Model</SelectLabel>
          {chatModels?.map((item) => {
            return <ModelItem key={item._id} item={item} />;
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default ModelSelection;

export const ModelItem = ({ item }: { item: ChatRoomModelSchemaType }) => {
  const { salinaToken } = useAuthStore();
  // const notificationTypeMap: Record<string, { icon: JSX.Element }> = {
  //   'anthropic/claude-3-5-sonnet-20240620': {
  //     icon: (
  //       <img
  //         src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
  //         alt="sonnet"
  //         height={12}
  //         width={12}
  //       />
  //     ),
  //   },
  //   'gpt-4o': {
  //     icon: <AiFillThunderbolt className="text-primary-500 size-full" />,
  //   },
  //   'gpt-4.1': {
  //     icon: <AiFillThunderbolt className="text-primary-500 size-full" />,
  //   },
  //   'anthropic/claude-sonnet-4-20250514': {
  //     icon: (
  //       <img
  //         src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
  //         alt="sonnet"
  //         height={12}
  //         width={12}
  //       />
  //     ),
  //   },
  //   'deepseek-chat': {
  //     icon: <Deepseek className="size-3" />,
  //   },
  // };

  const modelIcon = item.provider_image_url
    ? getNewImageUrl({
        imageUrl: item.provider_image_url,
        token: salinaToken.access_token || '',
      })
    : null;

  return (
    <SelectItem
      className="cursor-pointer"
      id={`homeroute-model-${item.name}`}
      value={item.model}
      key={item.model}
    >
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-single-folder group-hover:bg-hover-card-main flex items-center justify-center">
          {modelIcon ? (
            <img src={modelIcon} alt={item.name} className="size-5" />
          ) : (
            <AiFillThunderbolt className="text-primary-500 size-full" />
          )}
        </span>

        <span className="mr-1">{item.name}</span>
      </div>
    </SelectItem>
  );
};
