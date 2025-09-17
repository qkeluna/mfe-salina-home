/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-underscore-dangle */
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  // SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { ChatRoomModelSchemaType } from '@/schema/bebot';
import { useMainStore } from '@/zustand/stores/mainStore';
import DOMPurify from 'dompurify';
import parse, { domToReact } from 'html-react-parser';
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
      <TooltipWrapper
        side="bottom"
        content="Select Model"
        tooltipContentProps={{ align: 'start' }}
      >
        <SelectTrigger
          id="select-model-home"
          className="w-fit h-8 px-1 bg-home-field border-none focus:ring-0 shadow-none text-xs leading-[1.6] text-text-paragraph hover:bg-hover-button-chat"
          disabled={!!generateImage}
        >
          <SelectValue />
        </SelectTrigger>
      </TooltipWrapper>

      <SelectContent className="max-h-[250px] shadow-messageBarDefault">
        <SelectGroup className="group">
          {/* <SelectLabel>Select Model</SelectLabel> */}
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
  const { theme } = useTheme();

  const isSvgString = (url: string) => {
    return /<svg/.test(url);
  };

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
          {item.svg_text && isSvgString(item.svg_text) ? (
            <SvgFromDatabase
              svgString={item.svg_text}
              className={cn(
                'text-text-paragraph flex-shrink-0 size-[1.4rem] bg-single-folder rounded-full p-1',
                theme === 'light' && 'bg-[#F7F7F7]',
              )}
            />
          ) : (
            <AiFillThunderbolt
              className={cn(
                'text-primary-500 flex-shrink-0 size-[1.4rem] bg-single-folder rounded-full p-1',
                theme === 'light' && 'bg-[#F7F7F7]',
              )}
            />
          )}
        </p>

        <p className="mr-1">{item.name}</p>
      </div>
    </SelectItem>
  );
};

type Props = {
  svgString: string;
  className?: string;
};

export const SvgFromDatabase = ({ svgString, className }: Props) => {
  const clean = DOMPurify.sanitize(svgString, { USE_PROFILES: { svg: true } });

  const parsed = parse(clean, {
    replace: (domNode: any) => {
      // Only modify the <svg> tag to inject className and fix style
      if (domNode.name === 'svg') {
        const props = {
          ...domNode.attribs,
          // className: [domNode.attribs?.class || '', className].join(' ').trim(),
          className: cn(domNode.attribs?.class, className),
          style: {},
        };
        return <svg {...props}>{domToReact(domNode.children)}</svg>;
      }

      return null;
    },
  });

  return <>{parsed}</>;
};
