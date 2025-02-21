import { agentInitialValue } from '@/lib/constants';
import { IAgent } from '@/lib/typings/IAgentHomepage';
import { IQueryParams } from '@/lib/typings/IBebotChatroom';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const defaultQueryParams: IQueryParams = {
  chat_room_id: '',
  query: '',
  mode: '',
  source: '',
};

export interface ChatroomStoreState {
  currentChatId: string;
  setCurrentChatId: (value: string) => void;
  currentRoomId?: string;
  setCurrentRoomId: (value?: string) => void;
  isSuggestReply: boolean;
  setIsSuggestReply: (value: boolean) => void;
  selectedAgent?: string;
  setSelectedAgent: (value?: string) => void;
  selectedChatIds: Array<string>;
  setSelectedChatIds: (value: Array<string>) => void;

  currentAgent: IAgent;
  setCurrentAgent: (value: IAgent) => void;
  reset: () => void;
}

export interface QueryStoreState {
  queryParams: IQueryParams;
  setQueryParams: (value: IQueryParams) => void;
  clearQueryParams: () => void;
}

export const useChatroomStore = create<ChatroomStoreState>()((set) => {
  const initialCurrentRoomId = sessionStorage.getItem('currentRoomId');
  return {
    currentRoomId: initialCurrentRoomId || undefined,
    setCurrentRoomId: (value?: string) => {
      set({ currentRoomId: value });
      sessionStorage.setItem('currentRoomId', value || '');
    },
    isSuggestReply: true,
    setIsSuggestReply: (value: boolean) => set({ isSuggestReply: value }),
    selectedAgent: undefined,
    setSelectedAgent: (value?: string) => set({ selectedAgent: value }),
    currentChatId: '',
    setCurrentChatId: (value: string) => set({ currentChatId: value }),
    selectedChatIds: [],
    setSelectedChatIds: (value: Array<string>) =>
      set({ selectedChatIds: value }),

    currentAgent: agentInitialValue,
    setCurrentAgent: (value: IAgent) => set({ currentAgent: value }),
    reset: () => {
      set({
        currentChatId: '',
        selectedChatIds: [],
        currentRoomId: '',
        isSuggestReply: true,
        selectedAgent: undefined,
      });
    },
  };
});

export const useQueryParams = create<QueryStoreState>()(
  persist(
    (set) => {
      return {
        // query params
        queryParams: defaultQueryParams,
        setQueryParams: (response: IQueryParams) =>
          set((state) => ({
            ...state,
            queryParams: { ...state.queryParams, ...response },
          })),
        clearQueryParams: () => set({ queryParams: defaultQueryParams }),
      };
    },
    {
      name: 'salina-chatroom-query',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        queryParams: state.queryParams,
      }),
    },
  ),
);
