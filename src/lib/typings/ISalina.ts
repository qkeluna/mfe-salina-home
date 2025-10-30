import {
  ChapterGetResponseSchema,
  ChapterPostResponseSchema,
  CommonServerResponseSchema,
  CreateProcessIdRequestPayload,
  DocumentGetResponseSchema,
  GenerateSummaryRequestSchema,
  StreamUrlRequest,
  StreamUrlResponseSchema,
  SyncTranscriptionRequestSchema,
  TranscribeExportRequestSchema,
  TranscribeGetRequestSchema,
  TranscribeGetResponseSchema,
  TranscribeSchema,
  TranscribeSchemaResponseSchema,
  TranscribeTimestampIdiom,
  TranscribeTimestampIdiomResponseSchema,
  TranscribeTimestampSentence,
  TranscribeWordTimestamp,
  TranscriptTimestamps,
  TranslatedTranscriptResponseSchema,
  UpdateSegmentSchema,
  UpdateSentenceRequestSchema,
  UpdateSentenceResponseSchema,
  UpdateTimestampSchema,
  UrlMedaDataSchemaResponse,
  UrlMetadataSchema,
  abortUploadRequestPayload,
  sharePayload,
  transcribeWords,
} from '@/schema/salina';
// import { IWordSegments } from '@/zustand/stores/videoStore';
import { z } from 'zod';

export type ITranscriptTimestamps = z.infer<typeof TranscriptTimestamps>;

export type ITranscribeWordTimestamps = z.infer<typeof TranscribeWordTimestamp>;

export type ITranslatedCloseCaption = Omit<ITranscriptTimestamps, 'proofread'>;

export type ITranscriptWordsTimestamps = z.infer<typeof transcribeWords>;

export type ITranscribeSchema = z.infer<typeof TranscribeSchema>;

export type ITranslatedTranscriptResponseSchema = z.infer<
  typeof TranslatedTranscriptResponseSchema
>;

export type ITranscribeSchemaResponseSchema = z.infer<
  typeof TranscribeSchemaResponseSchema
>;

export type IStreamUrlResponseSchema = z.infer<typeof StreamUrlResponseSchema>;

export type IStreamUrlRequest = z.infer<typeof StreamUrlRequest>;
export type IUrlMedaDataResponseSchema = z.infer<
  typeof UrlMedaDataSchemaResponse
>;
export type IUrlMetadata = z.infer<typeof UrlMetadataSchema>;

export type ITranscribeExportRequest = z.infer<
  typeof TranscribeExportRequestSchema
>;

export type ISharePayload = z.infer<typeof sharePayload>;
export type ITranscribeGetRequest = z.infer<typeof TranscribeGetRequestSchema>;

export type ITranscribeGetResponse = z.infer<
  typeof TranscribeGetResponseSchema
>;

export type IUpdateTimestamp = z.infer<typeof UpdateTimestampSchema>;
export type IUpdateSegment = z.infer<typeof UpdateSegmentSchema>;

export type HandleQueryType = {
  platform?: 'bebot' | 'salina' | 'kurii';
  file_id: string;
  chat_room_id: string;
  isGenerateImage: boolean;
  mode?: 'short_summarize' | 'summarize' | 'outline' | 'premise' | 'search';
  message?: string;
  agent_name?: string;
  transcribed_id?: string;
  video_source?: string;
  file_type?: string;
  is_suggest_reply: boolean;
};

export type ICreateProcessIdRequestPayload = z.infer<
  typeof CreateProcessIdRequestPayload
>;

export type ICreateProcessIdResponsePayload = {
  process_id: string;
};

export type ICreateUploadLinksRequestPayload = {
  chunk_size?: number;
  process_id: string;
  extension: string;
  file_size: number;
};

export type ICreateUploadLinksResponsePayload = {
  success: boolean;
  server_response: string;
  upload_id: string | null;
  presigned_url: string[];
  is_multipart: boolean;
};

export interface IPart {
  PartNumber: number;
  ETag: string;
}

export interface ICompleteUploadRequestPayload {
  process_id: string;
  upload_id: string;
  parts: IPart[];
}

export interface ICompleteUploadResponse {
  success: boolean;
}

export interface IProcessVideoRequestPayload {
  process_id: string;
}

export interface IProcessVideoResponse {
  success: boolean;
  data: {
    presigned_url: {
      raw: string;
      converted: string;
    };
    file_name: string;
  };
}

export type IGetLinks = {
  process_id: string;
  file_type: string;
};

export type IGetLinksResponse = {
  data: {
    presigned_urls: {
      converted: string;
      raw: string;
    };
    file_name: string;
  };
  success: boolean;
};

export type IAbortUploadRequestPayload = z.infer<
  typeof abortUploadRequestPayload
>;

export type ITranscribedIdiomsResponse = z.infer<
  typeof TranscribeTimestampIdiomResponseSchema
>;

export type ITranscribedSentence = z.infer<typeof TranscribeTimestampSentence>;

export type ITranscribedIdiom = z.infer<typeof TranscribeTimestampIdiom>;

export type ICommonServerResponseSchema = z.infer<
  typeof CommonServerResponseSchema
>;

export type IChapterGetResponse = z.infer<typeof ChapterGetResponseSchema>;
export type IChapterPostResponse = z.infer<typeof ChapterPostResponseSchema>;
export type IGenerateSummaryRequestSchema = z.infer<
  typeof GenerateSummaryRequestSchema
>;
export type ISyncTranscriptionRequestSchema = z.infer<
  typeof SyncTranscriptionRequestSchema
>;

export type IPDFMarkdownGetResponse = z.infer<typeof DocumentGetResponseSchema>;

export type IUpdateSentenceRequest = z.infer<
  typeof UpdateSentenceRequestSchema
>;

export type IUpdateSentenceResponse = z.infer<
  typeof UpdateSentenceResponseSchema
>;

export type IPushAudioToSieve = {
  process_id: string;
  transcriber: 'assemblyai';
  url: string;
  diarized: boolean;
  file_id: string;
};

export type IPushToVAD = {
  process_id: string;
  url: string;
  is_multilingual: boolean;
};

export type IVADDetails = {
  job_details: {
    process_id: string;
    url: string;
    is_multilingual: boolean;
    environment: string;
  };
  queue_info: {
    redis_key: string;
    position_in_queue: number;
    queue_length_before: number;
    queue_length_after: number;
  };
  status: 'queued';
};

export type IPushToVADResponse = {
  success: boolean;
  server_response: string;
  message: string;
  data: IVADDetails;
};

export type IVADProgressData = {
  process_id: string;
  stage: string;
  progress_percentage: number;
  message: string;
  timestamp: number;
  elapsed_time: number;
};

export type IVADProgressResponse = {
  success: boolean;
  server_response: string;
  message: string;
  data: IVADProgressData;
};

export type IMergedMappings = {
  confidence: number;
  language_confidence: number;
  language_code: string;
  start: number;
  end: number;
};

export type IVADAnalysisData = {
  language_stats: {
    major_language_percentage: number;
    language_breakdown: {
      counts: {
        [key: string]: number;
      };
      durations: {
        [key: string]: number;
      };
      percentages: {
        [key: string]: number;
      };
    };
  };
  language_code: string;
  merged_mappings: IMergedMappings[];
};

export type IVADAnalysisResponse = {
  success: boolean;
  server_response: string;
  message: string;
  data: IVADAnalysisData;
};

export type IReleaseNoteExtra = {
  [key: string]: any;
};

export type ReleaseNote = {
  _id: string;
  version: string;
  type: string;
  categories: {
    features: string[];
    improvements: string[];
    bug_fixes: string[];
    security: string[];
  };
  created_at: string;
  updated_at: string;
  extra: IReleaseNoteExtra; // dynamic extra fields
};

export type IReleaseNotesResponse = {
  success: boolean;
  server_response: string;
  data: ReleaseNote[];
  metadata: {
    total: number;
    count: number;
    per_page: number;
    current_page: number;
    total_pages: number;
  };
};

export type ICreateReleaseNotePayload = {
  version: string;
  type: string;
  categories: {
    features: string[] | undefined;
    improvements: string[] | undefined;
    bug_fixes: string[] | undefined;
    security: string[] | undefined;
  };
  extra?: IReleaseNoteExtra;
};

export interface IEditReleaseNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  releaseNote: any;
}
