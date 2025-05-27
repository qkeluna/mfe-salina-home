import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import {
  IAbortUploadRequestPayload,
  ICompleteUploadRequestPayload,
  ICompleteUploadResponse,
  ICreateProcessIdRequestPayload,
  ICreateProcessIdResponsePayload,
  ICreateUploadLinksRequestPayload,
  ICreateUploadLinksResponsePayload,
  IGetLinks,
  IGetLinksResponse,
  IProcessVideoRequestPayload,
  IProcessVideoResponse,
} from '@/lib/typings/ISalina';
import { BEBOT, SALINA } from '@/shared/endpoints/endpoints';
import { IWaveform } from '@/zustand/stores/videoStore';
import axios from 'axios';
import { useMutation, useQuery } from 'react-query';

type PushJobPayload = {
  process_id: string;
  url: string;
  file_id: string;
};

type UploadVideoFilePayload = {
  transcription_id: string;
  file_size: number;
  platform: string;
  file: {
    type: string;
    transcription_name: string;
  };
};

type UploadVideoFileResponse = {
  data: {
    file_id: string;
    chat_room_id: string;
  };
  server_response: string;
  success: boolean;
};

const { GET, POST, DELETE } = useAxios();

export const useUploadVideo = () => {
  const createProcessId = async (payload: ICreateProcessIdRequestPayload) => {
    // const transformedPayload = transformPayload(payload);
    const response = await POST<ICreateProcessIdResponsePayload>({
      url: SALINA.NEW_WORKFLOW.CREATE_PROCESS_ID,
      data: payload,
    });
    return response.data;
  };

  const getUploadLinks = async (
    payload: ICreateUploadLinksRequestPayload,
    options?: { signal?: AbortSignal },
  ) => {
    const response = await GET<ICreateUploadLinksResponsePayload>({
      url: SALINA.NEW_WORKFLOW.UPLOAD_VIDEO,
      params: payload,
      signal: options?.signal,
    });
    return response.data;
  };

  const completeUploadRequest = async (
    payload: ICompleteUploadRequestPayload,
  ) => {
    // const transformedPayload = transformPayload(payload);
    const response = await POST<ICompleteUploadResponse>({
      url: SALINA.NEW_WORKFLOW.COMPLETE_UPLOAD,
      data: payload,
    });
    return response.data;
  };

  const processVideoRequest = async (payload: IProcessVideoRequestPayload) => {
    const transformedPayload = transformPayload(payload);
    const response = await POST<IProcessVideoResponse>({
      url: SALINA.NEW_WORKFLOW.PROCESS_VIDEO,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const promisedUploadRequest = async (
    url: string,
    file: any,
    cancelSource?: any,
    signal?: AbortSignal,
  ) => {
    try {
      const response =
        cancelSource || signal
          ? await axios.put(`${url}`, file, {
              headers: {
                'Content-Type': 'application/binary',
              },
              ...(!signal && { cancelToken: cancelSource.token }),
              ...(signal && { signal }),
            })
          : await axios.put(`${url}`, file, {
              headers: {
                'Content-Type': 'application/binary',
              },
            });

      if (response.headers) {
        return response.headers.etag;
      }
      throw new Error('No ETag found in response headers');
    } catch (err: unknown) {
      throw new Error((err as Error).message);
    }
  };

  const getVideoLinksDao = async (payload: IGetLinks) => {
    // const transformedPayload = transformPayload(payload);

    const response = await GET<IGetLinksResponse>({
      url: SALINA.NEW_WORKFLOW.GET_FILE_URL,
      params: payload,
    });
    return response.data;
  };

  const getVideoLinks = ({
    payload,
    retry = 3,
  }: {
    payload: IGetLinks;
    retry?: number;
  }) => {
    return useQuery<IGetLinksResponse, Error>(
      ['chatrooms', payload],
      () => getVideoLinksDao(payload),
      {
        cacheTime: Infinity,
        staleTime: Infinity,
        retry,
        enabled: !!payload.process_id,
      },
    );
  };

  const generateWaveform = async (file_url: string) => {
    const response = await POST<IWaveform>({
      url: SALINA.NEW_WORKFLOW.GET_JSON_WAVEFORM,
      body: {
        file: file_url,
      },
    });
    return response.data;
  };

  const pushAudioToSieve = async (payload: PushJobPayload) => {
    // const transformedPayload = transformPayload({
    //   url: file_url,
    //   process_id,
    // });

    // const formData = new FormData();
    // formData.append('token', transformedPayload);

    const updatedPayload = {
      ...payload,
      transcriber: 'assemblyai',
      diarized: true,
    };

    const response = await POST<any>({
      url: SALINA.NEW_WORKFLOW.PUSH,
      // params: {
      //   token: transformedPayload,
      // },

      data: updatedPayload,
    });

    return response.data;
  };

  const abortUpload = async (payload: IAbortUploadRequestPayload) => {
    const response = await DELETE({
      url: SALINA.NEW_WORKFLOW.ABORT_UPLOAD,
      params: payload,
    });
    return response.data;
  };

  const uploadVideoFile = async (payload: UploadVideoFilePayload) => {
    // const transformedPayload = transformPayload(payload);

    const response = await POST<UploadVideoFileResponse>({
      url: BEBOT.UPLOAD.VIDEO_FILES,
      data: payload,
    });

    return response.data;
  };

  const uploadVideoFileMutaion = () => {
    const mutation = useMutation({
      mutationFn: uploadVideoFile,
    });

    return mutation;
  };

  return {
    getVideoLinksDao,
    createProcessId,
    getUploadLinks,
    getVideoLinks,
    generateWaveform,
    pushAudioToSieve,
    completeUploadRequest,
    processVideoRequest,
    promisedUploadRequest,
    abortUpload,
    uploadVideoFileMutaion,
  };
};
