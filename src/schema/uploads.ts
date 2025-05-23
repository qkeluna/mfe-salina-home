export interface CreateProcessIDPayloadInterface {
  file_size: number;
  transcription_name: string;
  duration_in_seconds: number;
  access_token: string;
}

export interface CreateUploadLinksRequestPayloadInterface {
  chunk_size?: number;
  process_id: string;
  extension: string;
  file_size: number;
  access_token: string;
}

export interface IPart {
  PartNumber: number;
  ETag: string;
}

export interface ICompeteUploadRequestPayload {
  access_token: string;
  process_id: string;
  upload_id: string;
  parts: IPart[];
}

export interface IaPayload {
  access_token: string;
  process_id: string;
}
