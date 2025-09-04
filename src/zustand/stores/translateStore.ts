/* eslint-disable import/no-cycle */
import {
  removeDuplicateObjectBaseOnTimestamp,
  sortByTimestampStart,
} from '@/lib/helpers/stringHelpers';
import { SelectedLanguage } from '@/lib/typings/ISelectedLanguage';
import {
  TranslatedCloseCaption,
  TranslatedParagraps,
} from '@/lib/typings/salinaV2/ISalinaTranslated';
import { create, StateCreator } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';
import { ISegments } from './videoStore';

type OnDemandTranslationType = {
  inProgress: boolean;
  id: string;
};

export interface TranslatedMarkdownTextSplit {
  position_id: number;
  sentence: string;
}

export interface TranslatedMarkdownText {
  position_id_obj: number;
  splits: TranslatedMarkdownTextSplit[];
  token_count: number;
}

export interface UpdatedTranslatedMarkdownText {
  position_id: number;
  sentences: string;
}

interface TranslatedDocsMarkdown {
  splits: TranslatedMarkdownText[];
  _id: string;
  original_document_id: string;
}

export interface TranslatedData {
  _id: string;
  timestamp_start: string;
  index_item: number;
  timestamp_text: string;
  transcription_segment: number;
  segments?: Segment[];
  paragraph_id?: string; // foreigh key for original paragraph
  timestamp_cpl?: number;
  timestamp_cpm?: number;
  timestamp_cps?: number;
  timestamp_end: string;
  timestamp_wpm?: number;
  timestamp_wps?: number;
  is_reprocess?: boolean;
  version?: number;
  words?: TranslatedWord[];
  syncing_status?: 'synced' | 'pending' | 'failed' | '';
}

export interface TranslatedWord {
  _id: string;
  word_id?: string;
  process_id?: string;
  target_translation_iso_code?: string;
  timestamp_text: string;
  model_used?: string;
  timestamp_end: string;
  timestamp_start: string;
}

export interface Segment {
  _id: string;
  segment_idx: number;
  timestamp_text: string;
  timestamp_start: string;
  timestamp_end: string;
  speaker?: string;
  timestamp_cps?: number;
  timestamp_cpm?: number;
  timestamp_cpl?: number;
  words?: TranslatedWord[];
}

interface ParsedData {
  paragraph_id: string;
  text: string;
  language: string;
  paragraph_idx: number;
  segments: Segment[];
  sentences?: Segment[];
  _id: string;
}

interface TranslatedStoreType {
  selectedLanguageLabel: string | null;
  setSelectedLanguageLabel: (label: string | null) => void;

  selectedLanguageValue: string | null;
  setSelectedLanguageValue: (value: string | null) => void;

  selectedPlatform: string;
  setSelectedPlatform: (platform: string) => void;

  translationTargetLanguage: SelectedLanguage;
  setTranslationTargetLanguage: (language: SelectedLanguage) => void;

  isLoadingTranslation: boolean;
  setIsLoadingTranslation: (isLoading: boolean) => void;

  showTranslatedData: TranslatedData[];
  setShowTranslatedData: (data: TranslatedData[]) => void;
  addTranslatedData: (
    data: TranslatedData,
    callBack?: (data: TranslatedData[]) => void,
  ) => void;

  translatedMarkdownData: TranslatedDocsMarkdown;
  setTranslatedMarkdownData: (value: Partial<TranslatedDocsMarkdown>) => void;

  isTranslatingTranscript: boolean;
  setIsTranslatingTranscript: (data: boolean) => void;

  // showTranslatedCloseCaption: ITranslatedCloseCaption[];
  showTranslatedCloseCaption: TranslatedCloseCaption[];
  setShowTranslatedCloseCaption: (data: TranslatedCloseCaption[]) => void;
  addTranslatedCloseCaption: (data: TranslatedCloseCaption) => void;

  translatedProgress: number;
  setTranslatedProgress: (value: number) => void;

  translatedBy: String[];
  setTranslatedBy: (value: String[]) => void;

  hideTranslatedData: boolean;
  setHideTranslatedData: (value: boolean) => void;

  chunkTranslatedCloseCaption: any[];
  setChunkTranslatedCloseCaption: (value: any[]) => void;
  onDemandTranslation: OnDemandTranslationType;
  setOnDemandTranslation: (value: Partial<OnDemandTranslationType>) => void;

  translationService: string;
  setTranslationService: (value: string) => void;

  resetTranslatedData: () => void;
  resetTranslatedLanguage: () => void;

  parsedCloseCaption: ISegments[];
  setParsedCloseCaption: (value: ISegments[]) => void;
  addParsedCloseCaption: (value: ISegments) => void;

  // Speaker Modal Open
  speakerModalOpen: boolean;
  setSpeakerModalOpen: (value: boolean) => void;

  isWordCountMatch: boolean;
  setIsWordCountMatch: (value: boolean) => void;

  toReprocessTranslatedData: any[];
  setToReprocessTranslatedData: (value: any[]) => void;

  isReprocessingTranslation: boolean;
  setIsReprocessingTranslation: (value: boolean) => void;

  isReprocessingChunk: boolean;
  setIsReprocessingChunk: (value: boolean) => void;

  isWordCountLoading: boolean;
  setIsWordCountLoading: (value: boolean) => void;

  lastTranslationOrigin: string;
  setLastTranslationOrigin: (value: string) => void;

  vttLink: {
    original: string;
    translated: string;
  };
  setVttLink: (value: { original: string; translated: string }) => void;

  translatedParagraphs: TranslatedParagraps;
  setTranslatedParagraphs: (value: TranslatedParagraps) => void;

  parsedTranslatedParagraphs: ParsedData[];
  setParsedTranslatedParagraphs: (value: ParsedData[]) => void;
  addParsedTranslatedParagraphs: (value: ParsedData) => void;

  stopTranslation: React.MutableRefObject<boolean>;
}

// const getTranslationServiceFromUrl = (): string => {
//   const params = new URLSearchParams(window.location.search);
//   return params.get('translationService') || ''; // default to empty string if 'platform' param is not found
// };
// const translationLanguage = (): string => {
//   const params = new URLSearchParams(window.location.search);
//   return params.get('translationService') || ''; // default to empty string if 'platform' param is not found
// };

const LanguageInitialValue = {
  label: '',
  value: '',
};

const vttLinkInitialValue = {
  original: '',
  translated: '',
};

const middleWare: StateCreator<TranslatedStoreType> = (set) => ({
  selectedPlatform: 'gpt',
  setSelectedPlatform: (platform) => set({ selectedPlatform: platform }),

  translationService: 'gpt',
  setTranslationService: (service) => set({ translationService: service }),

  parsedCloseCaption: [], // this is for the translated version of the transcript
  setParsedCloseCaption: (value: ISegments[]) =>
    set({ parsedCloseCaption: value }),

  // addParsedCloseCaption: (value: ISegments) =>
  //   set((state) => ({
  //     parsedCloseCaption: [...state.parsedCloseCaption, value],
  //   })),

  addParsedCloseCaption: (value: ISegments) =>
    set((state) => {
      const existingIndex = state.parsedCloseCaption.findIndex(
        (seg) => seg.segment_idx === value.segment_idx,
      );

      if (existingIndex !== -1) {
        // Update existing segment
        const updatedCaptions = [...state.parsedCloseCaption];
        updatedCaptions[existingIndex] = value;
        return { parsedCloseCaption: updatedCaptions };
      }
      // Add new segment
      return { parsedCloseCaption: [...state.parsedCloseCaption, value] };
    }),

  translationTargetLanguage: LanguageInitialValue,
  setTranslationTargetLanguage: (language: SelectedLanguage) =>
    set({ translationTargetLanguage: language }),

  isLoadingTranslation: false,
  setIsLoadingTranslation: (isLoading) =>
    set({ isLoadingTranslation: isLoading }),

  selectedLanguageLabel: null,
  setSelectedLanguageLabel: (label) => set({ selectedLanguageLabel: label }),

  selectedLanguageValue: null,
  setSelectedLanguageValue: (value) => set({ selectedLanguageValue: value }),

  //
  isTranslatingTranscript: false,
  setIsTranslatingTranscript: (isTranslatingTranscript) =>
    set({ isTranslatingTranscript }),

  // store translated data in transcript
  showTranslatedData: [],
  setShowTranslatedData: (data) => set({ showTranslatedData: data }),
  addTranslatedData: (value, callBack) =>
    set((state) => {
      const combinedData = [...state.showTranslatedData, value];

      // reverse to keep the latest item then remove duplicates and reverse again to get the correct order
      const reversedData = [...combinedData].reverse();

      const uniqueArray = removeDuplicateObjectBaseOnTimestamp(reversedData);

      const sortedArray = sortByTimestampStart(uniqueArray);

      if (callBack) {
        callBack(sortedArray);
      }
      return {
        showTranslatedData: sortedArray,
      };
    }),

  // store translated markdown data
  translatedMarkdownData: {
    splits: [],
    _id: '',
    original_document_id: '',
  },
  setTranslatedMarkdownData: (value) =>
    set((state) => ({
      ...state,
      translatedMarkdownData: { ...state.translatedMarkdownData, ...value },
    })),

  // store translated data in close caption
  showTranslatedCloseCaption: [],
  setShowTranslatedCloseCaption: (data) =>
    set({ showTranslatedCloseCaption: data }),
  addTranslatedCloseCaption: (data) =>
    set((state) => {
      const combinedData = [...state.showTranslatedCloseCaption, data];

      // reverse to keep the latest item then remove duplicates and reverse again to get the correct order
      const reversedData = [...combinedData].reverse();
      const uniqueArray =
        removeDuplicateObjectBaseOnTimestamp(reversedData).reverse();

      const sortedArray = sortByTimestampStart(uniqueArray);

      return {
        showTranslatedCloseCaption: sortedArray,
      };
    }),

  translatedProgress: 0,
  setTranslatedProgress: (value: number) => set({ translatedProgress: value }),

  translatedBy: [],
  setTranslatedBy: (value) => set({ translatedBy: value }),

  hideTranslatedData: true,
  setHideTranslatedData: (value: boolean) => set({ hideTranslatedData: value }),

  speakerModalOpen: false,
  setSpeakerModalOpen: (value: boolean) => set({ speakerModalOpen: value }),

  chunkTranslatedCloseCaption: [],
  setChunkTranslatedCloseCaption: (value: any[]) =>
    set({ chunkTranslatedCloseCaption: value }),
  onDemandTranslation: {
    id: '',
    inProgress: false,
  },
  setOnDemandTranslation: (value) =>
    set((state) => ({
      onDemandTranslation: { ...state.onDemandTranslation, ...value },
    })),

  resetTranslatedData: () =>
    set({
      translationTargetLanguage: LanguageInitialValue,
      selectedLanguageLabel: null,
      selectedLanguageValue: null,
      hideTranslatedData: true,
      isTranslatingTranscript: false,
    }),

  resetTranslatedLanguage: () =>
    set({
      translationTargetLanguage: LanguageInitialValue,
    }),

  isWordCountMatch:
    sessionStorage.getItem('isWordCountMatch') === 'true' || false,
  setIsWordCountMatch: (value: boolean) => {
    sessionStorage.setItem('isWordCountMatch', `${value}`);
    set({ isWordCountMatch: value });
  },

  toReprocessTranslatedData: [],
  setToReprocessTranslatedData: (value: any[]) =>
    set({ toReprocessTranslatedData: value }),

  isReprocessingTranslation: false,
  setIsReprocessingTranslation: (value: boolean) =>
    set({ isReprocessingTranslation: value }),

  isReprocessingChunk: false,
  setIsReprocessingChunk: (value: boolean) =>
    set({ isReprocessingChunk: value }),

  isWordCountLoading: false,
  setIsWordCountLoading: (value: boolean) => set({ isWordCountLoading: value }),

  lastTranslationOrigin: '',
  setLastTranslationOrigin: (value: string) =>
    set({ lastTranslationOrigin: value }),

  vttLink: vttLinkInitialValue,
  setVttLink: (value: { original: string; translated: string }) =>
    set({ vttLink: value }),

  translatedParagraphs: {
    _id: '',
    language: '',
    model: '',
    transcribe_timestamps: [],
  },

  setTranslatedParagraphs: (value: TranslatedParagraps) =>
    set({ translatedParagraphs: value }),

  // store parsed translated paragraphs
  parsedTranslatedParagraphs: [],
  setParsedTranslatedParagraphs: (value) =>
    set({ parsedTranslatedParagraphs: value }),

  addParsedTranslatedParagraphs: (value) =>
    set((state) => {
      const existingIndex = state.parsedTranslatedParagraphs.findIndex(
        (seg) => seg.paragraph_idx === value.paragraph_idx,
      );

      if (existingIndex !== -1) {
        // Update existing segment
        const updatedParagraphs = [...state.parsedTranslatedParagraphs];
        updatedParagraphs[existingIndex] = value;
        return { parsedTranslatedParagraphs: updatedParagraphs };
      }

      // Add new segment
      const combinedData = [...state.parsedTranslatedParagraphs, value];

      return {
        parsedTranslatedParagraphs: combinedData,
      };
    }),

  stopTranslation: { current: false },
});

export const translatedStore = create<TranslatedStoreType>()(middleWare);

export const useTranslatedStore = createStoreWithSelectors(translatedStore);
