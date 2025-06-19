import { useAxios } from '@/hooks/useAxios';
import {
  IAddNotesToChatRequestPayload,
  IAddNotesToChatResponsePayload,
  IChatModelsResponse,
  IChatRoomAutoGenerateResponsePayload,
  IChatRoomRequestPayload,
  IChatRoomResponsePayload,
  IChatroomAutoGenerateRequestPayload,
  ICreateChatRoomRequestPayload,
  ICreateChatRoomResponsePayload,
  IDeleteChatRoomRequestPayload,
  IDeleteChatRoomResponsePayload,
  IUpdateChatRoomRequestPayload,
  IUpdateChatRoomResponsePayload,
} from '@/lib/typings/IBebotChatroom';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useInfiniteQuery, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const bebotChatroomService = () => {
  const { setSelectedModelObject, selectedModel } = useMainStore([
    'setSelectedModelObject',
    'selectedModel',
  ]);

  const getChatRoomDao = async (payload?: IChatRoomRequestPayload) => {
    const response = await GET<IChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.ROOMS,
      params: payload,
    });
    return response.data;
  };

  const getChatRoom = ({
    payload,
    enabled,
    retry = 3,
    refetchOnWindowFocus = true,
  }: {
    payload: IChatRoomRequestPayload;
    enabled: boolean;
    retry?: number;
    refetchOnWindowFocus?: boolean;
  }) => {
    return useQuery<IChatRoomResponsePayload, Error>(
      ['chatrooms', payload],
      () => getChatRoomDao(payload),
      { enabled, staleTime: Infinity, retry, refetchOnWindowFocus },
    );
  };

  // payload: IChatRoomRequestPayload,
  // enabled: boolean,
  // queryKeyName: string = 'infinite_chatrooms',
  // staleTime: number = Infinity,

  const getInfiniteChatrooms = ({
    payload,
    enabled,
    queryKeyName = 'infinite_chatrooms',
    staleTime = Infinity,
  }: {
    payload: IChatRoomRequestPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IChatRoomResponsePayload, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getChatRoomDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IChatRoomResponsePayload) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  const createChatRoom = async (payload: ICreateChatRoomRequestPayload) => {
    const response = await POST<ICreateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.CREATE,
      data: payload,
    });
    return response.data;
  };

  const updateChatRoom = async (payload: IUpdateChatRoomRequestPayload) => {
    const response = await POST<IUpdateChatRoomResponsePayload>({
      url: BEBOT.CHATROOM.UPDATE,
      data: payload,
    });
    return response.data;
  };

  const deleteChatRoom = async (payload: IDeleteChatRoomRequestPayload) => {
    const response = await DELETE<IDeleteChatRoomResponsePayload, any>({
      url: BEBOT.CHATROOM.DELETE(payload.chat_room_ids),
    });
    return response.data;
  };

  const autoGenerateChatroomName = async (
    payload: IChatroomAutoGenerateRequestPayload,
  ) => {
    const response = await POST<IChatRoomAutoGenerateResponsePayload>({
      url: BEBOT.CHATROOM.AUTO_GENERATE,
      data: payload,
    });
    return response.data;
  };

  const addNotesToChatroom = async (payload: IAddNotesToChatRequestPayload) => {
    const response = await POST<IAddNotesToChatResponsePayload>({
      url: BEBOT.CHATROOM.ADD_REFERENCE,
      data: payload,
    });
    return response.data;
  };

  const getChatModels = async () => {
    const response = await GET<IChatModelsResponse>({
      url: BEBOT.LLM.CHAT_MODELS,
    });
    return response.data;
  };

  const getChatModelsQuery = () => {
    return useQuery({
      queryKey: ['chat_models'],
      queryFn: getChatModels,
      staleTime: Infinity,
      select: (data) => {
        if (selectedModel) {
          setSelectedModelObject(
            data.data.find((item) => item.model === selectedModel),
          );
        }
        return data.data.sort((a, b) => a.name.localeCompare(b.name));
      },
    });
  };

  return {
    getChatRoom,
    createChatRoom,
    updateChatRoom,
    getInfiniteChatrooms,
    deleteChatRoom,
    autoGenerateChatroomName,
    addNotesToChatroom,
    getChatModels,
    getChatModelsQuery,
  };
};
