import UploadTranscoderCard from '@/components/customs/Transcoder/UploadTranscoderCard';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock the TranscoderVModel class
vi.mock('@/core/services/Transcoder', () => {
  return {
    __esModule: true,
    default: class MockTranscoderVModel {
      isLoaded = true;

      checkLogs = vi.fn();

      onStatusChange = vi.fn((callback) => callback('loaded'));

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

// Mock ThemeProvider
vi.mock('@/providers/ThemeProvider', () => ({
  useTheme: () => ({
    theme: 'light',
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

describe('UploadTranscoderCard', () => {
  it('should render the component', () => {
    render(<UploadTranscoderCard />);

    expect(screen.getByText('Upload file')).toBeInTheDocument();
  });

  it('should render the upload area after FFmpeg loads', () => {
    render(<UploadTranscoderCard />);

    // The component should initially show a loading spinner
    // expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();

    // After FFmpeg loads (mocked to be loaded), the upload area should be visible
    expect(screen.getByText('Click to upload')).toBeInTheDocument();
    expect(screen.getByText('or Drop files here')).toBeInTheDocument();
    expect(screen.getByText(/AAC, AVI, FLAC, FLV/)).toBeInTheDocument();
  });
});
