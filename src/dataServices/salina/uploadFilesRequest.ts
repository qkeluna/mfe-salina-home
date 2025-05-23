import { CONFIG } from '@/config/config';
import { TRANSCODER } from '@/shared/endpoints/endpoints';
import { useAxios } from '@/hooks/useAxios';
import {
  CreateProcessIDPayloadInterface,
  CreateUploadLinksRequestPayloadInterface,
  ICompeteUploadRequestPayload,
  IProcessVideoRequestPayload,
} from '@/schema/uploads';
import {
  ICompleteUploadResponse,
  ICreateProcessIDResponse,
  IGetUploadLinksResponse,
  IProcessVideoResponse,
} from '@/zustand/stores/videoStore';
import Axios from 'axios';
import sign from 'jwt-encode';

const { POST, GET } = useAxios();

async function CreateProcessIDRequest(
  payload: CreateProcessIDPayloadInterface,
) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const response = await POST<ICreateProcessIDResponse>({
    url: TRANSCODER.CREATE_PROCESS_ID,
    params: {
      token: encodedToken,
    },
  });

  return response.data;
}

async function GetUploadLinksRequest(
  payload: CreateUploadLinksRequestPayloadInterface,
) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const response = await GET<IGetUploadLinksResponse>({
    url: TRANSCODER.UPLOAD_VIDEO,
    params: {
      token: encodedToken,
    },
  });
  return response.data;
}

async function CompleteUploadRequest(payload: ICompeteUploadRequestPayload) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const formdata = new FormData();
  formdata.append('token', encodedToken);

  const response = await POST<ICompleteUploadResponse>({
    url: TRANSCODER.COMPLETE_UPLOAD,
    params: {
      token: encodedToken,
    },
  });
  return response.data;
}

async function ProcessVideoRequest(payload: IProcessVideoRequestPayload) {
  const encodedToken = sign(payload, CONFIG.ACCESS_SECRET);
  const formdata = new FormData();
  formdata.append('token', encodedToken);

  const response = await POST<IProcessVideoResponse>({
    url: TRANSCODER.PROCESS_VDEO,
    params: {
      token: formdata,
    },
  });
  return response.data;
}

async function PromisedUploadRequest(url: string, file: any) {
  return Axios.put(`${url}`, file, {
    headers: {
      'Content-Type': 'application/binary',
    },
  })
    .then((response) => {
      // console.log("ETag", response.headers['etag']);
      if (response.headers) {
        return response.headers.etag;
      }
    })
    .catch((err) => {
      throw new Error(err);
    });
}

export {
  CompleteUploadRequest,
  // UploadFile,
  CreateProcessIDRequest,
  GetUploadLinksRequest,
  ProcessVideoRequest,
  PromisedUploadRequest,
};
