import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAbortUploadRequestPayload,
  IGetLinks,
  IGetLinksResponse,
  IPushAudioToSieve,
  IPushToVAD,
  IPushToVADResponse,
  IVADAnalysisResponse,
  IVADProgressResponse,
} from '@/lib/typings/ISalina';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

interface ApiErrorResponse {
  response?: {
    data: {
      data: {
        message: string;
      };
    };
  };
}

const useUploadVideoFileService = () => {
  const useUploadVideoFile = async (payload: any) => {
    const transformedPayload = transformPayload(payload.data);
    const formData = new FormData();
    formData.append('token', transformedPayload);
    formData.append('video_source', payload.file);

    const response = await POST<any>({
      url: SALINA.TRANSCRIBE.FILE_UPLOAD,
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  };

  const getVideoLinks = async (payload: IGetLinks) => {
    const transformedPayload = transformPayload(payload);

    const response = await GET<IGetLinksResponse>({
      url: SALINA.NEW_WORKFLOW.GET_FILE_URL,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  // const getVideoLinks = ({
  //   payload,
  //   retry = 3,
  // }: {
  //   payload: IGetLinks;
  //   retry?: number;
  // }) => {
  //   return useQuery<IGetLinksResponse, Error>(
  //     ["video_links", payload],
  //     () => getVideoLinksDao(payload),
  //     { cacheTime: Infinity, staleTime: Infinity, retry }
  //   );
  // };

  const pushAudioToSieve = async (payload: IPushAudioToSieve) => {
    const response = await POST<any>({
      url: SALINA.NEW_WORKFLOW.SIEVE,
      data: {
        process_id: payload.process_id,
        transcriber: 'assemblyai',
        url: payload.url,
        diarized: payload.diarized,
        file_id: payload.file_id,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  };

  const abortUpload = async (payload: IAbortUploadRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await DELETE({
      url: SALINA.NEW_WORKFLOW.ABORT_UPLOAD,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const pushToVAD = async (payload: IPushToVAD) => {
    const response = await POST<IPushToVADResponse>({
      url: SALINA.VAD.PUSH,
      data: payload,
    });
    return response.data;
  };

  const getVADProgressDao = async ({ process_id }: { process_id: string }) => {
    const response = await GET<IVADProgressResponse>({
      url: SALINA.VAD.PROGRESS,
      params: {
        process_id,
      },
    });
    return response.data;
  };

  const getVADProgress = ({
    process_id,
    refetch,
    retry = false,
  }: {
    process_id: string;
    refetch?: boolean;
    retry?: boolean;
  }) => {
    return useQuery<IVADProgressResponse, ApiErrorResponse>(
      ['vad_progress', process_id],
      () => getVADProgressDao({ process_id }),
      {
        refetchInterval: 3000,
        enabled: refetch && !!process_id,
        retry,
      },
    );
  };

  const getVADAnalysis = async ({ process_id }: { process_id: string }) => {
    const response = await GET<IVADAnalysisResponse>({
      url: SALINA.VAD.ANALYSIS,
      params: {
        process_id,
      },
    });
    return response.data;
  };

  return {
    useUploadVideoFile,
    getVideoLinks,
    pushAudioToSieve,
    abortUpload,
    pushToVAD,
    getVADProgress,
    getVADAnalysis,
  };
};

export default useUploadVideoFileService;
