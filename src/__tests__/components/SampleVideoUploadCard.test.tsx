import SampleVideoUploadCard from '@/components/customs/Onboarding/SampleVideoUploadCard';
import useOnboardingVideoService from '@/dataServices/salina/onboardingVideo';
import { IOnboardingVideo } from '@/schema/video';
import { useSampleVideoStore } from '@/zustand/stores/sampleVideoStore';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider, UseQueryResult } from 'react-query';
import { BrowserRouter, useSearchParams } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock react-router-dom's useSearchParams
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: vi.fn(() => [new URLSearchParams(), vi.fn()]),
  };
});

const mockVideoData: IOnboardingVideo = {
  _id: 'test-id',
  sample_id: 'sample-1',
  length_duration: 185,
  file_size: 93.3,
  chat_room_id: 'test-room',
  file_id: 'test-file',
  presigned_urls: {
    raw: 'https://example.com/raw',
    converted: 'https://example.com/converted',
  },
  file_name: 'Podcast Show.mp4',
};

// Mock the video service
vi.mock('@/dataServices/salina/onboardingVideo', () => {
  return {
    default: vi.fn(() => ({
      useOnboardingVideo: async () => mockVideoData,
      onboardingVideo: () =>
        ({
          data: mockVideoData,
          isLoading: false,
          error: null,
          isError: false,
          isSuccess: true,
          status: 'success',
          isFetching: false,
          isRefetching: false,
          dataUpdatedAt: Date.now(),
          errorUpdatedAt: 0,
          failureCount: 0,
          errorUpdateCount: 0,
          isLoadingError: false,
          isPaused: false,
          isPlaceholderData: false,
          isPreviousData: false,
          isRefetchError: false,
          isStale: false,
          isIdle: false,
          isFetched: true,
          isFetchedAfterMount: true,
          refetch: vi.fn(),
          remove: vi.fn(),
        }) as UseQueryResult<IOnboardingVideo, Error>,
    })),
  };
});

// Mock the store
vi.mock('@/zustand/stores/sampleVideoStore', () => ({
  useSampleVideoStore: vi.fn(),
}));

// Mock local storage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
  removeItem: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

describe('SampleVideoUploadCard Component', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const mockOnSampleSelect = vi.fn();
  const mockOnSampleComplete = vi.fn();

  // Mock the window.location
  const mockLocation = {
    href: 'http://localhost:3000',
    ancestorOrigins: {} as DOMStringList,
    hash: '',
    host: 'localhost:3000',
    hostname: 'localhost',
    origin: 'http://localhost:3000',
    pathname: '/',
    port: '3000',
    protocol: 'http:',
    search: '',
    assign: vi.fn(),
    reload: vi.fn(),
    replace: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Reset useSearchParams mock
    (useSearchParams as jest.Mock).mockImplementation(() => [
      new URLSearchParams(),
      vi.fn(),
    ]);

    // Setup sample video store mock
    (useSampleVideoStore as any).mockImplementation(() => ({
      selectedLanguage: 'English',
    }));

    // Setup localStorage mock
    mockLocalStorage.getItem.mockReturnValue(
      JSON.stringify({
        state: {
          user: {
            token: 'test-token',
          },
        },
      }),
    );

    // Setup location mock
    Object.defineProperty(window, 'location', {
      value: mockLocation,
      writable: true,
    });
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <SampleVideoUploadCard
            onSampleSelect={mockOnSampleSelect}
            onSampleComplete={mockOnSampleComplete}
          />
        </QueryClientProvider>
      </BrowserRouter>,
    );
  };

  it('renders the component with sample video details', async () => {
    await act(async () => {
      renderComponent();
    });

    expect(screen.getByText('Try a sample video')).toBeInTheDocument();
    expect(screen.getByText('Podcast Show.mp4')).toBeInTheDocument();
    expect(screen.getByText('93.3 MB')).toBeInTheDocument();
    expect(screen.getByText('3 mins 5 sec')).toBeInTheDocument();
  });

  it('handles upload button click without translation language', async () => {
    await act(async () => {
      renderComponent();
    });

    const uploadButton = screen.getByRole('button', { name: 'Upload' });

    await act(async () => {
      fireEvent.click(uploadButton);
    });

    expect(mockOnSampleSelect).toHaveBeenCalled();
    expect(mockOnSampleComplete).toHaveBeenCalled();

    // Verify the URL construction
    const expectedBaseUrl =
      'http://localhost:3000/transcriptions/transcription';
    const expectedParams = 'processId=test-id&rid=test-room&fileId=test-file';
    expect(mockLocation.href).toBe(`${expectedBaseUrl}?${expectedParams}`);
  });

  it('handles upload with translation language selected', async () => {
    // Mock URL search params to include translation language
    const searchParams = new URLSearchParams('tl=Spanish');
    (useSearchParams as jest.Mock).mockImplementation(() => [
      searchParams,
      vi.fn(),
    ]);

    await act(async () => {
      renderComponent();
    });

    const uploadButton = screen.getByRole('button', { name: 'Upload' });

    await act(async () => {
      fireEvent.click(uploadButton);
    });

    // Verify URL includes translation parameters
    const expectedBaseUrl =
      'http://localhost:3000/transcriptions/transcription';
    const expectedParams =
      'processId=test-id&rid=test-room&fileId=test-file&translationLanguage=Spanish&translationService=gpt&onboarding=true';
    expect(mockLocation.href).toBe(`${expectedBaseUrl}?${expectedParams}`);
  });

  it('disables the component when disabled prop is true', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <QueryClientProvider client={queryClient}>
            <SampleVideoUploadCard
              disabled
              onSampleSelect={mockOnSampleSelect}
              onSampleComplete={mockOnSampleComplete}
            />
          </QueryClientProvider>
        </BrowserRouter>,
      );
    });

    const uploadButton = screen.getByRole('button', { name: 'Upload' });
    expect(uploadButton).toBeDisabled();
  });

  it('shows language dropdown and handles selection', async () => {
    await act(async () => {
      renderComponent();
    });

    const languageButton = screen.getByText('English');
    expect(languageButton).toBeInTheDocument();
  });

  it('handles API loading state', async () => {
    // Override the default mock for this test only
    vi.mocked(useOnboardingVideoService).mockImplementation(() => ({
      useOnboardingVideo: async () => mockVideoData,
      onboardingVideo: () =>
        ({
          data: undefined,
          error: null,
          isError: false,
          isLoading: true,
          isSuccess: false,
          status: 'loading',
          isFetching: true,
          isRefetching: false,
          dataUpdatedAt: 0,
          errorUpdatedAt: 0,
          failureCount: 0,
          errorUpdateCount: 0,
          isLoadingError: false,
          isPaused: false,
          isPlaceholderData: false,
          isPreviousData: false,
          isRefetchError: false,
          isStale: false,
          isIdle: false,
          isFetched: false,
          isFetchedAfterMount: false,
          refetch: vi.fn(),
          remove: vi.fn(),
        }) as UseQueryResult<IOnboardingVideo, Error>,
    }));

    await act(async () => {
      renderComponent();
    });

    const uploadButton = screen.getByRole('button', { name: 'Upload' });
    expect(uploadButton).toBeDisabled();
  });
});
