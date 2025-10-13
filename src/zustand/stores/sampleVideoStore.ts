import { create } from 'zustand';
import { createStoreWithSelectors } from './createStoreWithSelectors';

type SampleVideoStoreType = {
  selectedLanguage: string;
  setSelectedLanguage: (response: string) => void;
};

export const sampleVideoStore = create<SampleVideoStoreType>((set) => ({
  selectedLanguage: '',
  setSelectedLanguage: (selected) => set({ selectedLanguage: selected }),
}));

export const useSampleVideoStore = createStoreWithSelectors(sampleVideoStore);
