/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { RedditNew, SalinaBot, YoutubeNew } from '@/assets/icons';
import Arxiv from '@/assets/icons/Arxiv';
import WikipediaLogo from '@/assets/icons/WikipediaLogo';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { PopoverClose } from '@radix-ui/react-popover';
import { useLocation, useSearchParams } from 'react-router-dom';
import SubHeading from '../Typography/SubHeading';

interface ContentItems {
  key: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  disabled?: boolean;
}

const SearchContent = () => {
  const {
    setSelectedSearchSource,
    setSearchPopoverOpen,
    selectedSearchSource,
  } = useMainStore([
    'setSelectedSearchSource',
    'setSearchPopoverOpen',
    'selectedSearchSource',
  ]);
  const { payloads, setPayloads } = useChatStore(['payloads', 'setPayloads']);
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  const contentItems: Array<ContentItems> = [
    {
      key: 'salina',
      icon: <SalinaBot className="size-4" />,
      title: 'Salina Assistant',
      description: 'AI assistant for everyday tasks',
    },
    {
      key: 'any',
      icon: <Icon icon="noto:globe-showing-americas" className="h-4 w-4" />,
      title: 'Web Search',
      description: `Search the internet for answers`,
    },
    {
      key: 'academic',
      icon: (
        <div className="flex h-[15px] w-[30px] items-center justify-center rounded-full">
          <Arxiv />
        </div>
      ),
      title: 'Arxiv',
      description: 'Find academic papers and research',
    },
    {
      key: 'reddit',
      icon: <RedditNew />,
      title: 'Reddit',
      description: `Browse discussions and communities`,
    },
    {
      key: 'youtube',
      icon: <YoutubeNew />,
      title: 'Youtube',
      description: 'Search for videos and content',
    },
    {
      key: 'wikipedia',
      icon: (
        <div className="flex h-4 w-4 items-center justify-center rounded-full">
          <WikipediaLogo className="size-full" />
        </div>
      ),
      title: 'Wikipedia',
      description: 'Look up facts and encyclopedic information',
    },
    // {
    //   key: 'tiktok',
    //   icon: (
    //     <div className="h-4 w-4 rounded-full  flex items-center justify-center">
    //       <Tiktok />
    //     </div>
    //   ),
    //   title: 'TikTok',
    //   description: 'Sparking trends and creativity in seconds',
    // },
  ];

  return (
    <div className="grid gap-2 md:grid-cols-3">
      {contentItems.map((item) => (
        <PopoverClose asChild id={`${item.key}-search-content`}>
          <div
            className={cn(
              'flex max-w-[150px] cursor-pointer flex-col items-start justify-start gap-1 rounded-md px-4 py-2 hover:bg-hover-source-option',
              item.disabled && 'cursor-not-allowed bg-home-card/40',
              selectedSearchSource &&
                selectedSearchSource.key === item.key &&
                'bg-hover-source-option',
            )}
            key={item.key}
            onClick={() => {
              if (!item.disabled) {
                setSelectedSearchSource(item);

                if (!pathname.includes('home')) {
                  setSearchParams(
                    (prev) => {
                      prev.set('source', `${item.key}`);
                      return prev;
                    },
                    { replace: true },
                  );
                }

                setSearchPopoverOpen(false);
                setPayloads({
                  ...payloads,
                  selected_focus: item.key,
                  is_ai_search: item.key !== 'salina',
                });
              }
            }}
          >
            <div className="mb-2 flex flex-col gap-2">
              {item.icon}
              <SubHeading level={5} className="font-semibold">
                {item.title}
              </SubHeading>
            </div>

            <SubHeading level={6} className="font-normal text-placeholder-dark">
              {item.description}
            </SubHeading>
          </div>
        </PopoverClose>
      ))}
    </div>
  );
};

export default SearchContent;
