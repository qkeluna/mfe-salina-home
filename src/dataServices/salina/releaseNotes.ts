import { useAxios } from '@/hooks/useAxios';
import {
  ICreateReleaseNotePayload,
  IReleaseNotesResponse,
} from '@/lib/typings/ISalina';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useQuery } from 'react-query';

interface IGetReleaseNotesPayload {
  page?: number;
  per_page?: number;
}

const releaseNotes = () => {
  const { GET, POST, PUT, DELETE } = useAxios();

  const getReleaseNotesDao = async (payload: IGetReleaseNotesPayload) => {
    const response = await GET<IReleaseNotesResponse>({
      url: BEBOT.RELEASE_NOTES.GET,
      params: payload,
    });

    return response.data;
  };

  const getReleaseNotes = ({
    payload,
    enabled,
    retry = 3,
    refetchOnWindowFocus = true,
  }: {
    payload: IGetReleaseNotesPayload;
    enabled: boolean;
    retry?: number;
    refetchOnWindowFocus?: boolean;
  }) => {
    return useQuery<IReleaseNotesResponse, Error>(
      ['release-notes', payload],
      () => getReleaseNotesDao(payload),
      {
        enabled,
        staleTime: Infinity,
        retry,
        refetchOnWindowFocus,
      },
    );
  };

  const getInfiniteReleaseNotes = ({
    payload,
    enabled,
    queryKeyName = 'infinite_release_notes',
    staleTime = Infinity,
  }: {
    payload: IGetReleaseNotesPayload;
    enabled?: boolean;
    queryKeyName?: string;
    staleTime?: number;
  }) => {
    return useInfiniteQuery<IReleaseNotesResponse, Error>(
      [queryKeyName, payload],
      async ({ pageParam }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };
        const response = await getReleaseNotesDao(pagePayload);

        return response;
      },
      {
        enabled,
        getNextPageParam: (lastPage: IReleaseNotesResponse) => {
          const nextPage = (lastPage?.metadata?.current_page || 0) + 1;
          return nextPage <= lastPage?.metadata?.total_pages ? nextPage : null;
        },
        keepPreviousData: false,
        staleTime,
      },
    );
  };

  const getReleaseNote = async (payload: { release_note_id: string }) => {
    const response = await GET<IReleaseNotesResponse>({
      url: `${BEBOT.RELEASE_NOTES.GET}/${payload.release_note_id}`,
    });
    return response.data;
  };

  const createReleaseNote = async (payload: ICreateReleaseNotePayload) => {
    const response = await POST({
      url: BEBOT.RELEASE_NOTES.GET,
      data: payload,
    });
    return response.data;
  };

  const updateReleaseNote = async (
    payload: ICreateReleaseNotePayload & { release_note_id: string },
  ) => {
    const response = await PUT({
      url: `${BEBOT.RELEASE_NOTES.GET}${payload.release_note_id}`,
      data: payload,
    });
    return response.data;
  };

  const deleteReleaseNote = async (payload: { release_note_id: string }) => {
    const response = await DELETE({
      url: `${BEBOT.RELEASE_NOTES.GET}${payload.release_note_id}`,
    });
    return response.data;
  };

  return {
    getReleaseNotes,
    getInfiniteReleaseNotes,
    getReleaseNote,
    createReleaseNote,
    updateReleaseNote,
    deleteReleaseNote,
  };
};

export default releaseNotes;
