/* eslint-disable class-methods-use-this */
import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import UploadCardModal from '@/components/customs/Transcoder/UploadCardModal';
import { ThemeProvider } from '@/providers';
import '@testing-library/jest-dom';

// Mock Worker
class MockWorker {
  onmessage: null;

  constructor() {
    this.onmessage = null;
  }

  postMessage() {}

  terminate() {}
}

// Add Worker to global scope
global.Worker = MockWorker as unknown as typeof Worker;

// Mock necessary dependencies
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/' }),
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

// Mock FFmpeg with a successful load
vi.mock('@ffmpeg/ffmpeg', () => ({
  FFmpeg: vi.fn().mockImplementation(() => ({
    load: vi.fn().mockImplementation(() => {
      // Simulate successful loading
      return Promise.resolve();
    }),
    on: vi.fn(),
    writeFile: vi.fn().mockResolvedValue(undefined),
    exec: vi.fn().mockResolvedValue(undefined),
    readFile: vi.fn().mockResolvedValue(new Uint8Array()),
    terminate: vi.fn(),
  })),
}));

vi.mock('@ffmpeg/util', () => ({
  fetchFile: vi.fn().mockResolvedValue(new Uint8Array()),
  toBlobURL: vi.fn().mockResolvedValue('blob-url'),
}));

// Mock hooks and services
vi.mock('@/hooks/useChunkVideo', () => ({
  useVideoChunk: () => ({
    handleChunkVideo: vi.fn().mockResolvedValue(1),
  }),
}));

vi.mock('@/dataServices/salina/new-workflow/uploadVideo', () => ({
  useUploadVideo: () => ({
    createProcessId: vi.fn().mockResolvedValue({ process_id: '123' }),
    getUploadLinks: vi.fn().mockResolvedValue({
      presigned_url: ['url1'],
      upload_id: '456',
    }),
    abortUpload: vi.fn().mockResolvedValue({}),
    completeUploadRequest: vi.fn().mockResolvedValue({ success: true }),
    promisedUploadRequest: vi.fn().mockResolvedValue({}),
    getVideoLinksDao: vi.fn().mockResolvedValue({}),
    uploadVideoFileMutaion: () => ({
      mutateAsync: vi.fn().mockResolvedValue({
        data: { file_id: '789', chat_room_id: '101112' },
      }),
    }),
  }),
}));

vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    closeModal: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/authStore', () => ({
  useAuthStore: () => ({
    user: { token: 'mock-token' },
  }),
}));

// Mock react-query
vi.mock('react-query', () => ({
  useMutation: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ data: {} }),
    isLoading: false,
  }),
  useQueryClient: () => ({
    invalidateQueries: vi.fn(),
  }),
}));

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(() => ({
    matches: false,
    addListener: vi.fn(),
    removeListener: vi.fn(),
  })),
});

// Mock URL.createObjectURL
global.URL.createObjectURL = vi.fn(() => 'mocked-url');

describe('UploadCardModal', () => {
  it('renders upload area', async () => {
    render(
      <ThemeProvider defaultTheme="dark" storageKey="theme">
        <UploadCardModal />
      </ThemeProvider>,
    );

    expect(screen.getByText('Upload file')).toBeInTheDocument();

    // Wait for FFmpeg to load and the upload area to appear
    await waitFor(() => {
      expect(screen.getByText(/Click to upload/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Drop files here/i)).toBeInTheDocument();
  });

  it('renders upload area after FFmpeg loads', async () => {
    render(
      <ThemeProvider defaultTheme="dark" storageKey="theme">
        <UploadCardModal />
      </ThemeProvider>,
    );

    expect(screen.getByText('Upload file')).toBeInTheDocument();

    expect(screen.queryByText(/Click to upload/i)).not.toBeInTheDocument();

    // Wait for FFmpeg to load and the upload area to appear
    await waitFor(() => {
      expect(screen.getByText(/Click to upload/i)).toBeInTheDocument();
    });

    // Check for all elements that should be visible after FFmpeg loads
    expect(screen.getByText(/Drop files here/i)).toBeInTheDocument();

    const uploadArea = screen.getByText(/Click to upload/i).closest('div');
    expect(uploadArea).toBeInTheDocument();

    expect(screen.getByText(/Upload file/i)).toBeInTheDocument();
  });
});
