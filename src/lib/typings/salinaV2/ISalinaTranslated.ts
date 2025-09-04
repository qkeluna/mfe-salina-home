import { SyncingStatus } from '../ICommon';
import {
  PendingParagraphEdits,
  PendingSentenceEdits,
  TranscribeSegment,
  TranscribeSentence,
  VersionHistoryByParagraphPayload,
} from './ISalinaTranscribe';

export interface TranslatedParagraphApiResponse {
  success: boolean;
  server_response: string;
  message: string;
  data: TranslatedParagraps;
  metadata: Metadata;
}

export interface TranslatedParagraphByIdApiResponse {
  success: boolean;
  server_response: string;
  message: string;
  data: TranslatedTimestampData[];
  metadata: Metadata;
}

interface Metadata {
  has_more: boolean;
  next_cursor?: any;
  limit: number;
}

export interface TranslatedParagraps {
  _id: string;
  language: string;
  model?: any;
  transcribe_timestamps: TranslatedTimestampData[];
}

export interface TranslatedTimestampData {
  _id: string;
  paragraph_idx: number;
  process_id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  text?: string;
  sentences: Sentence[];
  words?: TranslatedWords[];
  is_reprocess?: boolean;
}

interface Sentence {
  _id: string;
  process_id: string;
  sentence_idx: number;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;
  words: TranslatedWords[];
}

export interface TranslatedWords {
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text: string;

  process_id?: string;
  confidence?: number;
  speaker?: string;
  word_segment_idx?: number;
  is_deleted?: boolean;
  created_by?: string;
  updated_by?: string;
  date_created?: string;
  date_updated?: string;
}

export interface TranslatedCloseCaption {
  id?: string;
  _id: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text?: string;
  text?: string;
  words: TranslatedWords[];
  process_id?: string;
  isTemp?: boolean;
  syncing_status?: SyncingStatus;
}

// TRANSLATED SEGMENTS

export interface TranslatedSegmentsResponse {
  data: TranslatedCloseCaption[];
  metadata: {
    total: number;
    skip: number;
    limit: number;
    page: number;
    total_pages: number;
  };
}

export interface AddNewTranslatedSegmentPayload {
  process_id: string;
  target_translation_iso_code: string;
  model_used: string;
  timestamp_start: string;
  timestamp_end: string;
  timestamp_text?: string;
}

export interface AddTranslatedSegmentResponse {
  success: boolean;
  server_response: string;
  message: string;
  data: {
    translated_segment: string;
    translated_paragraph: string;
    translated_sentence: string;
    translated_words: TranslatedWords[];
  };
}

// TRANSLATED SEGMENTS

// Batch Update Translated Segment

export interface BatchUpdateTranslatedSegmentPayload {
  process_id: string;
  model_used: string;
  target_translation_iso_code: string;
  segments: {
    segment_id: string;
    timestamp_start: string;
    timestamp_end: string;
    timestamp_text: string;
  }[];
}

export interface BatchUpdateTranslatedSegmentResponse {
  success: boolean;
  server_response?: string;
  message?: string;
  data: {
    old_segments: TranscribeSegment[];
    new_segments: TranscribeSegment[];
  };
}

export interface BatchUpdateTranslatedParagraphPayload {
  process_id: string;
  model_used: string;
  target_translation_iso_code: string;
  paragraph_updates: PendingParagraphEdits[];
}

export interface BatchUpdateTranslatedParagraphResponse {
  success: boolean;
  // data: {
  //   old_paragraph: BatchUpdateParagraph;
  //   new_paragraph: BatchUpdateParagraph;
  // }[];
  data: any; // any for now to handle inconsistent response
}

export interface BatchUpdateTranslatedSentencePayload {
  process_id: string;
  model_used: string;
  target_translation_iso_code: string;
  sentences: PendingSentenceEdits[];
}

export interface BatchUpdateTranslatedSentenceResponse {
  data: {
    old_sentence: TranscribeSentence;
    new_sentence: TranscribeSentence;
  }[];
}

// Version History
export interface VersionHistoryByParagraphTranslatedPayload
  extends VersionHistoryByParagraphPayload {
  language: string;
  model_used: string;
}
