import { useAxios } from '@/hooks/useAxios';
import {
  GetFilesPayload,
  IFilesResponse,
  UpadateFilePayload,
} from '@/lib/typings/IFile';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const useFileServices = () => {
  const getFiles = async (payload?: GetFilesPayload) => {
    const response = await GET<IFilesResponse>({
      url: BEBOT.UPLOAD.FILES,
      params: payload,
    });

    return response.data;
  };

  const getInifiniteFiles = ({
    keyName,
    payload,
    isEnabled,
    staleTime = Infinity,
  }: {
    keyName: string;
    payload?: GetFilesPayload;
    isEnabled?: boolean;
    staleTime?: number;
  }) => {
    return useInfiniteQuery({
      queryKey: [`${keyName}`, payload],
      queryFn: async ({ pageParam = 1 }: any) => {
        const pagePayload = {
          ...payload,
          page: pageParam,
        };

        const response = await getFiles(pagePayload);
        return response;
      },

      enabled: isEnabled,

      getNextPageParam: (lastPage: IFilesResponse) => {
        const nextPage = (lastPage.metadata.pagination.current_page || 0) + 1;
        return nextPage <= lastPage.metadata.pagination.total_pages
          ? nextPage
          : null;
      },

      keepPreviousData: true,
      staleTime,
    });
  };

  const updateFile = async (payload: UpadateFilePayload) => {
    const response = await POST({
      url: BEBOT.UPLOAD.UPDATE,
      data: payload,
    });

    return response.data;
  };

  // type DeleteFilePayload = {
  //   file_id: string[];
  // };

  const deleteFile = async (payload: string[]) => {
    const response = await DELETE({
      url: BEBOT.UPLOAD.DELETE,
      data: payload,
    });

    return response.data;
  };

  return {
    deleteFile,
    updateFile,
    getFiles,
    getInifiniteFiles,
  };
};
