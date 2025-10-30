import { create } from 'zustand';

interface ReleaseNotesState {
  isCreateReleaseNoteModalOpen: boolean;
  setIsCreateReleaseNoteModalOpen: (
    isCreateReleaseNoteModalOpen: boolean,
  ) => void;

  releaseNotes: any[];
  setReleaseNotes: (releaseNotes: any[]) => void;
}

export const useReleaseNotesStore = create<ReleaseNotesState>((set) => ({
  isCreateReleaseNoteModalOpen: false,
  setIsCreateReleaseNoteModalOpen: (isCreateReleaseNoteModalOpen) =>
    set({ isCreateReleaseNoteModalOpen }),

  releaseNotes: [],
  setReleaseNotes: (releaseNotes) => set({ releaseNotes }),
}));
