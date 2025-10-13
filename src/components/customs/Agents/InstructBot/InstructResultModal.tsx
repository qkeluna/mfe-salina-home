/* eslint-disable no-nested-ternary */
// /* eslint-disable react/no-unescaped-entities */
// import React from 'react';
// import ClockIcon from '@/assets/icons/ClockIcon';
// import EditIcon from '@/assets/icons/EditIcon';
// import StarFilledIcon from '@/assets/icons/StarFilledIcon';
// import DeleteIcon from '@/assets/icons/DeleteIcon';
// import { Copy } from '@/assets/icons';
import ClockIcon from '@/assets/icons/ClockIcon';
import CopyWithAi from '@/assets/icons/CopyWithAi';
import { Button } from '@/components/ui';
import { markDownElements } from '@/hooks/useMarkDown';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';
import { copyText } from '@/lib/helpers/copyText';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import LazyLoader from '../../AnimatedLoader/LazyLoader';
import Heading from '../../Typography/Heading';
import SubHeading from '../../Typography/SubHeading';
import { Flex, TooltipWrapper } from '../../Wrappers';
import PasteToChatModal from './PasteToChatModal';

const InstructResultModal = () => {
  const parentRef = useRef<HTMLDivElement>(null);
  const { chat, setBuboyResponse, buboyResponse } = useChatStore([
    'chat',
    'setBuboyResponse',
    'buboyResponse',
  ]);
  const scrollToBottom = useScrollToBottom();

  useEffect(() => {
    if (chat.buboyBotIsTyping && parentRef && parentRef.current) {
      setBuboyResponse(chat.buboyChatJoinedTextResponse);
      scrollToBottom(parentRef);
    }
  }, [chat.buboyChatJoinedTextResponse]);

  return (
    <div
      ref={parentRef}
      className="scrollbar h-[calc(100vh-275px)] w-full overflow-auto"
    >
      {buboyResponse.length > 0 || chat.buboyBotIsTyping ? (
        <Flex className="w-auto rounded-md bg-background-main">
          {buboyResponse.length > 0 ? (
            <div className="flex w-full flex-col gap-2 rounded-md border border-stroke-card px-4 py-2">
              <Flex variant="betweenCentered">
                <Flex variant="startCentered" className="h-full gap-2">
                  <ClockIcon className="w-4 text-icon-main" />
                  <p className="hidden text-sm lg:flex">Just now</p>
                </Flex>
                <Flex variant="endCentered">
                  <PasteToChatModal
                    content={buboyResponse}
                    disabled={chat.buboyBotIsTyping}
                  />
                  <TooltipWrapper content="Copy" side="bottom">
                    <Button
                      id="copy-button-instruct"
                      onClick={() => copyText(buboyResponse)}
                      variant="ghost"
                      className="rounded-full px-2.5 py-0 hover:bg-hover-main hover:text-text-paragraph"
                      icon={<CopyWithAi className="h-4 w-4" />}
                      disabled={chat.buboyBotIsTyping}
                    />
                  </TooltipWrapper>
                </Flex>
              </Flex>
              <div className="w-full truncate break-words text-sm">
                <ReactMarkdown
                  children={buboyResponse}
                  remarkPlugins={[remarkGfm]}
                  components={markDownElements({
                    id: 'buboy',
                  })}
                />
              </div>
            </div>
          ) : (
            <div className="flex h-[2rem] w-full items-center justify-center bg-red-500/0">
              <LazyLoader />
            </div>
          )}
        </Flex>
      ) : (
        <Flex className="relative min-h-[200px] w-full flex-1 flex-col items-center justify-center rounded-md bg-background-main p-2 px-4">
          <Heading level={5} className="font-bold">
            No Results yet!
          </Heading>
          <SubHeading level={6} className="text-center text-text-paragraph">
            Click on Generate to start generating results
          </SubHeading>
        </Flex>
      )}
    </div>
  );
};

export default InstructResultModal;
