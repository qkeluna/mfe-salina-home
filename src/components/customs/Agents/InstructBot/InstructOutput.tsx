/* eslint-disable react/no-unescaped-entities */
import { useChatStore } from '@/zustand/stores/chatStore';

// import { useEffect } from 'react';
import Result from '@/assets/icons/Result';
import WorkHistory from '@/assets/icons/WorkHistory';
import { Flex } from '../../Wrappers';
import InstructHistoryModal from './InstructHistoryModal';
import InstructResultModal from './InstructResultModal';
import NavBar, { INavRoutes } from './NavBar';

const InstructOutput = () => {
  const { chat, setChat, isLoading } = useChatStore([
    'chat',
    'setChat',
    'isLoading',
  ]);

  const navRoutes: INavRoutes[] = [
    {
      path: `/result`,
      icon: (
        <Result
          className={`${
            chat.instruchPanelActive === 'result'
              ? 'stroke-primary-500 text-primary-500'
              : 'stroke-textPrimary-400 text-black'
          } ${isLoading && 'pointer-events-none opacity-30'}`}
        />
      ),
      name: 'Results',
      key: 'result',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'result' });
      },
    },
    {
      path: `/history`,
      icon: (
        <WorkHistory
          className={`${
            chat.instruchPanelActive === 'history'
              ? 'stroke-primary-500 text-primary-500'
              : 'stroke-textPrimary-400 text-black'
          }`}
        />
      ),
      name: 'History',
      key: 'history',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'history' });
      },
    },
  ];

  return (
    <Flex className="h-auto w-full flex-col gap-4 border-l border-stroke-card">
      <div className="w-full border-b border-stroke-card">
        <NavBar activeState={chat.instruchPanelActive} navRoutes={navRoutes} />
      </div>
      <div className="h-auto w-full px-4 pt-4">
        {/* card */}
        {chat.instruchPanelActive === 'history' ? (
          <InstructHistoryModal />
        ) : (
          <InstructResultModal />
        )}
      </div>
    </Flex>
  );
};

export default InstructOutput;
