/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-array-index-key */
/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { userAgentService } from '@/dataServices/buboy/userAgent';
import useChatHooks from '@/hooks/useChatHooks';
import {
  extractServerErrorMessage,
  generateInstructbotPayload,
} from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatStore } from '@/zustand/stores/chatStore';
import useInstructBotFileStore from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { useEffect, useMemo, useRef } from 'react';
import { useMutation } from 'react-query';
import Heading from '../../Typography/Heading';
import { Flex } from '../../Wrappers';
import AgentModule from '../AgentModule';
import InstructBotObjectives from './InstructBotObjectives';
import InstructOutput from './InstructOutput';

interface Props {
  agent: IAgent;
}

const InstructBotModal = ({ agent }: Props) => {
  // const [prompts, setPrompts] = useState<any[]>();
  const abortControllerRef = useRef<AbortController>();
  const { handleBuboyChat, handlePromptStats } = useChatHooks();
  const { chat, setChat, setBuboyResponse } = useChatStore([
    'chat',
    'setChat',
    'setBuboyResponse',
  ]);
  const { getAgents } = userAgentService();
  const { user } = useAuthStore();
  const { threadId, setThreadId } = useAgentListStore([
    'threadId',
    'setThreadId',
  ]);
  const { inputValues, setInputValues, prompts, setPrompts, selectedOption } =
    useInstructBotStore();
  const { fileAttachment, s3url } = useInstructBotFileStore();
  // const [activeTab, setActiveTab] = useState<string>('generate');

  const { createChatThread } = chatThreadService();
  const { mutateAsync: createChatThreadMutation } =
    useMutation(createChatThread);

  // const [inputValues, setInputValues] = useState<string[]>([]);
  // const [selectOpt, setSelectOpt] = useState('');
  // const [selectedTools, setSelectedTools] = useState<Array<string | null>>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const createChatThreadResponse = await createChatThreadMutation({
          agent_id: agent._id,
        });

        const chatThreadId = createChatThreadResponse._id;
        setThreadId(chatThreadId);
      } catch (error) {
        const { message } = extractServerErrorMessage(error);
        toast({
          variant: 'destructive',
          title: toastLang.error,
          description: message,
        });
      }
    };

    fetchData();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [agent._id]);

  const { isLoading: agentsLoading, data: agents } = getAgents({
    initialPayload: {
      _id: agent._id,
    },
    enabled: !!agent._id,
  });

  const agentsDataMemo = useMemo(() => {
    if (agents) {
      return agents.pages.flatMap((page) => page.data);
    }
    return [];
  }, [agents]);

  // const refetchCommercialUrl = async () => {
  //   await queryClient.invalidateQueries('agents_user_all');
  // };

  // useEffect(() => {
  //   if (!agentsLoading && !agentsError && agents) {
  //     refetchCommercialUrl();
  //   }
  // }, [agentsLoading, agentsError, agents]);

  const inputs = useMemo(() => {
    if (Array.isArray(agent?.prompt_variables)) {
      // Check if prompt_variables is an array
      const combinedKeyValuePair = agent.prompt_variables.map((item) => ({
        key: item.display_name,
        value: item.value,
        mode: item.mode,
        tool: item.tools,
      }));
      return combinedKeyValuePair;
    }
    return [];
  }, [agent?.prompt_variables]);

  const handleGenerate = () => {
    const finalPrompt: string = agent?.prompt! || '';

    if (!finalPrompt) return;

    const modifiedPrompt = generateInstructbotPayload({
      editableContentPrompts: finalPrompt,
      prompts,
      selectedOption,
      fileAttachment,
    });

    const payloads = {
      message: modifiedPrompt.instruction,
      chat_thread_id: threadId,
      agent_id: agent?._id!,
      user_id: user?._id!,
      prompt_variables: modifiedPrompt.promptVariables || [],
      fileAttachment,
      s3url,
    };

    abortControllerRef.current?.abort(); // Cancel any previous request
    abortControllerRef.current = new AbortController();

    setBuboyResponse('');
    setChat({ ...chat, instruchPanelActive: 'result', buboyBotIsTyping: true });
    handleBuboyChat(payloads, abortControllerRef.current?.signal);
    handlePromptStats(agent._id!);
  };

  useEffect(() => {
    setPrompts(inputs);
    setInputValues(inputs.map(() => ''));
  }, [inputs]);

  return (
    <Flex className="w-full h-[calc(100vh-190px)]">
      <Flex className="justify-start w-full h-full p-1 bg-background-main rounded-lg">
        <Flex className="w-full h-full border rounded-md border-stroke-card">
          <div className="w-[400px] h-full">
            <div className="flex-1 h-auto p-4 border-b border-stroke-card">
              <Heading className="font-semibold break-all truncate" level={4}>
                {agent?.agent_name}
              </Heading>
            </div>
            <div className="h-fit max-h-[calc(100vh-375px)] py-3 overflow-auto scrollbar ">
              <div className="pl-4 pr-2 ">
                <InstructBotObjectives objectiveInput={inputs || []} />
              </div>
            </div>

            <div className="fixed items-center justify-between w-full pt-3 pl-4 bottom-14">
              <Button
                size="sm"
                id="instruct-bot-generate"
                disabled={
                  inputValues.some((value) => !value) ||
                  chat.buboyBotIsTyping ||
                  inputs.length === 0
                }
                onClick={handleGenerate}
                className="py-0"
              >
                Generate
              </Button>
            </div>
          </div>
          <div className="h-auto w-[400px]">
            <InstructOutput />
          </div>
          <AgentModule
            agents={agentsDataMemo}
            // refetch={refetchAgents}
            isModal
            isAgentsLoading={agentsLoading}
          />
        </Flex>
      </Flex>
    </Flex>
  );
};

export default InstructBotModal;
