/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-underscore-dangle */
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
import { cn, getNewImageUrl } from '@/lib/utils';
import { ChatRoomModelSchemaType } from '@/schema/bebot';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AiFillThunderbolt } from 'react-icons/ai';
import { TooltipWrapper } from '../Wrappers';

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
      <TooltipWrapper side="bottom" content="Select Model">
        <SelectTrigger
          id="select-model-home"
          className="w-fit h-8 px-1 bg-message-bar-main border-none focus:ring-0 shadow-none text-xs leading-[1.6] text-text-paragraph hover:bg-hover-button-chat"
          disabled={!!generateImage}
        >
          <SelectValue />
        </SelectTrigger>
      </TooltipWrapper>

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
      <div className="flex items-center gap-2 text-xs">
        <p
          className={cn(
            'rounded-full flex-shrink-0 bg-single-folder group-hover:bg-hover-card-main flex items-center justify-center p-0 ',
          )}
        >
          {modelIcon ? (
            <img
              src={modelIcon}
              alt={item.name}
              className="size-[1.4rem] flex-shrink-0 object-cover"
            />
          ) : (
            <AiFillThunderbolt className="text-primary-500 size-full" />
          )}
        </p>

        <p className="mr-1">{item.name}</p>
      </div>
    </SelectItem>
  );
};
