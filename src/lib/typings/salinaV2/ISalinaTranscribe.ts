import { TranscribeTimestampIdiom } from '@/schema/salina';
import { z } from 'zod';
import { SyncingStatus } from '../ICommon';

export interface TranscribeMetadata {
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  from_: number;
  to: number;
}

export interface TranscribeSentencesMetadata {
  current_page: number;
  items_per_page: number;
  total_pages: number;
  total_timestamps: number;
}

export interface TranscribeWord {
  _id: string;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;

  speaker?: string;
  version?: number;
  confidence?: number;
  word?: string;
  word_segment_idx?: number | undefined;
  word_id?: string;
  is_deleted?: boolean;
}

export interface TranscribeSegment {
  _id: string;
  id?: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string; // this is where should be the text
  timestamps_text?: string; // for now since response returns timestamps_text instead of timestamp_text
  text?: string; // for now since response returns text instead of timestamp_text
  speaker: string;
  version: number;
  words: TranscribeWord[];
  timestamp_cpl?: number;
  timestamp_cpm?: number;
  timestamp_wpm?: number;
  timestamp_cps?: number;
  timestamp_wps?: number;
  proofread?: boolean;
  segment_idx?: number;
  segment_id?: string;
  isTemp?: boolean;
  original_segment_id?: string;
  syncing_status?: SyncingStatus;
}

export interface TranscribeSentence {
  _id: string;
  sentence_id?: string;
  timestamp_start: string;
  timestamp_end: string;
  version?: number;
  idioms_available?: boolean;
  idioms?: z.infer<typeof TranscribeTimestampIdiom>[];
  // segments: TranscribeSegment[];
  timestamp_text?: string;
  sentence: string;
  sentence_idx: number;
  words: TranscribeWord[];
  syncing_status?: SyncingStatus;
  refetching?: boolean;
}

export type ApplyFosSuggestionResponse = {
  data: {
    idioms_available: true;
    is_deleted: false;
    model_used: string;
    original_sentence_id: string;
    process_id: string;
    target_translation_iso_code: string;
    timestamp_end: string;
    timestamp_start: string;
    timestamp_text: string;
    translated_by: string;
    translation_id: string;
    updated_by: string;
    version: number;
    chapter: null;
    created_by: string;
    date_created: string;
    date_updated: string;
    id: string;
    idioms: z.infer<typeof TranscribeTimestampIdiom>[];

    words: {
      confidence: number;
      created_by: string;
      date_created: string;
      date_updated: string;
      id: string;
      is_deleted: boolean;
      model_used: string;
      process_id: string;
      speaker: string | null;
      target_translation_iso_code: string;
      timestamp_end: string;
      timestamp_start: string;
      timestamp_text: string;
      translation_id: string;
      updated_by: string;
      version: number;
      word_segment_idx: number;
      word_type: string;
    }[];
  };
  message: string;
};

export interface TranscriptByParagraphsWithoutSentences {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  segments: TranscribeSegment[];
  words?: TranscribeWord[];
  // extended fields
  text?: string;
  chapter?: number;
  sentence?: null;
  idioms_available?: boolean;
}

export interface TranscriptByParagraphs {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  version: number;
  timestamp_text?: string;
  text?: string;
  // sentences: TranscribeSentence[];
  words: TranscribeWord[];
  syncing_status?: SyncingStatus;
  is_missing_transcript?: boolean;
}

export interface TranscriptByParagraphsResponse {
  server_response: string;
  success: boolean;
  data: TranscriptByParagraphs[];
  metadata: TranscribeMetadata;
}

export interface TranscriptBySegmentsResponse {
  data: TranscribeSegment[];
  meta: TranscribeMetadata;
}

export interface TranscriptBySentencesResponse {
  data: TranscribeSentence[];
  meta: TranscribeMetadata;
}

export interface PendingSegmentEdits {
  _id: string;
  timestamp_text: string;
  timestamp_start?: string;
  timestamp_end?: string;
}

export interface PendingParagraphEdits {
  paragraph_id: string;
  paragraph_start: string;
  paragraph_end: string;
  paragraph_text: string;
}

export interface BatchUpdateSegmentPayload {
  process_id: string;
  segment_updates: PendingSegmentEdits[];
}

interface UpdateSegmentResponse {
  segment_id: string;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  words: {
    word_id: string;
    word: string;
    timestamp_start: string;
    timestamp_end: string;
    speaker: string;
    version: number;
    confidence: number;
  }[];
}

export interface BatchUpdateSegmentResponse {
  success: boolean;
  data: {
    _id: string;
    segment_timestamps: UpdateSegmentResponse[];
  };
}

export interface BatchUpdateParagraphPayload {
  process_id: string;
  paragraph_updates: PendingParagraphEdits[];
}

export interface BatchUpdateParagraphResponse {
  success: boolean;
  data: {
    _id: string;
    paragraph_timestamps: [
      {
        paragraph_id: string;
        paragraph_text: string;
        paragraph_old_id: string;
        words: TranscribeWord[];
      },
    ];
  };
}

export interface BatchUpdateParagraph {
  paragraph_id: string;
  paragraph_text: string;
  paragraph_old_id: string;
  words: TranscribeWord[];
  version: number;
  sentences: TranscribeSentence[];
  segments: TranscribeSegment[];
}

export interface PendingSentenceEdits {
  process_id: string;
  timestamp_text: string;
  timestamp_start: string;
  version?: number;
}

export interface BatchUpdateSentencePayload {
  process_id: string;
  sentences: PendingSentenceEdits[];
}

interface UpdateSentenceResponse {
  timestamp_start: string;
  timestamp_end: string;
  word: string;
  version: number;
  confidence: number;
  speaker: string;
}

export interface BatchUpdateSentenceResponse {
  server_response: string;
  sentences: UpdateSentenceResponse[];
}

export interface VersionHistory {
  date_created: string;
  version: number;
}

export interface VersionHistoryResponse {
  success: boolean;
  server_response: string;
  data: VersionHistory[];
}

export interface VersionHistoryByParagraphPayload {
  process_id: string;
  version: number;
  limit?: number;
  page?: number;
}

export interface VersionHistoryByParagraphResponse {
  data: TranscriptByParagraphsWithoutSentences[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface GetSegmentsUpdatedTimestampResponse {
  data: TranscribeSegment[];
  metadata: {
    total: number;
    skip: number;
    limit: number;
  };
}

/** WEBSOCKET RESPONSE TYPES */

export interface WebsocketTranscriptionResponse {
  _id: string;
  language_code: string;
  segments: WebsocketSegment[];
  timestamp_text: string;
  timestamp_end: string;
  timestamp_start: string;
  transcription_segment: number;
  words: WebsocketWord[];
}

export interface WebsocketSegment {
  _id: string;
  timestamp_end: string;
  timestamp_start: string;
  timestamp_text: string;
  words: WebsocketWord[];
}

export interface WebsocketWord {
  _id: string;
  word: string;
  timestamp_start: string;
  timestamp_end: string;
  confidence: number;
  segment_id: string;
  speaker: string;
}

/** WEBSOCKET RESPONSE TYPES */

// Missing Transcript
export interface MissingTranscript {
  start: number;
  end: number;
  type: 'missing transcription' | 'missing_start' | 'missing_end';
}

export interface IMissingTranscriptResponse {
  data: MissingTranscript[];
  success: boolean;
}
