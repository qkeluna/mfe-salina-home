import UploadTranscoderCard from '@/components/customs/Transcoder/UploadTranscoderCard';
import { screen } from '@testing-library/react';
import { vi } from 'vitest';
// Use the custom render with providers
import { render } from '../test-utils';

// Mock React Router hooks
vi.mock('react-router-dom', () => ({
  useLocation: () => ({
    pathname: '/',
    search: '',
    hash: '',
    state: null,
  }),
  useNavigate: () => vi.fn(),
}));

// Mock the TranscoderVModel class
vi.mock('@/core/services/Transcoder', () => {
  return {
    __esModule: true,
    default: class MockTranscoderVModel {
      isLoaded = true;

      checkLogs = vi.fn();

      onStatusChange = vi.fn((callback) => {
        // Simulate the loaded status immediately
        setTimeout(() => callback('loaded'), 0);
      });

      processMedia = vi.fn();

      terminate = vi.fn();

      reload = vi.fn();
    },
  };
});

// Mock react-timer-hook
vi.mock('react-timer-hook', () => ({
  useStopwatch: () => ({
    minutes: 0,
    seconds: 0,
    start: vi.fn(),
    reset: vi.fn(),
    pause: vi.fn(),
  }),
}));

// Mock useUploadVideo hook
vi.mock('@/dataServices/salina/new-workflow/uploadVideo', () => ({
  useUploadVideo: () => ({
    createProcessId: vi.fn(),
    getUploadLinks: vi.fn(),
    promisedUploadRequest: vi.fn(),
  }),
}));

// Mock zustand stores that might be used
vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    setModalConfig: vi.fn(),
    openUploadVideoModal: false,
    setOpenUploadVideoModal: vi.fn(),
  }),
}));

describe('UploadTranscoderCard', () => {
  it('should render the component', () => {
    render(<UploadTranscoderCard />);

    expect(screen.getByText('Upload file')).toBeInTheDocument();
  });

  it('should render the upload area after FFmpeg loads', async () => {
    render(<UploadTranscoderCard />);

    // Wait for the FFmpeg loaded state to be set
    expect(await screen.findByText('Upload file')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Please note that you can only upload one file this time.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Salina supports multiple file formats.'),
    ).toBeInTheDocument();
  });
});
