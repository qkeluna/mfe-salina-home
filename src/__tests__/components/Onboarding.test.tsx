import Onboarding from '@/components/customs/Onboarding/Onboarding';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the stores
vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: vi.fn(),
}));

vi.mock('@/zustand/stores/authStore', () => ({
  useAuthStore: vi.fn(),
}));

// Mock the services
vi.mock('@/dataServices/salina/onBoardingService', () => ({
  onBoardingService: () => ({
    postOnboardingDetails: vi.fn(),
  }),
}));

vi.mock('@/dataServices/auth/updateUserDetails', () => ({
  updateUserDetailService: () => ({
    updateUserDetails: vi.fn().mockResolvedValue({}),
  }),
}));

// Mock the media query hook
vi.mock('@/hooks/useMediaQuery', () => ({
  default: () => false,
}));

// Mock ONBOARDING constant
vi.mock('@/lib/lang/onboardingLang', () => ({
  ONBOARDING: {
    PAGES: [
      {
        id: 1,
        page: 'Test Page Content',
      },
    ],
  },
}));

describe('Onboarding Component', () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
  const mockCloseModal = vi.fn();
  const mockSetModalConfig = vi.fn();
  const mockSetUser = vi.fn();
  const mockUser = { id: '1', salina_walkthrough: false };

  type MainStore = {
    closeModal: () => void;
    setModalConfig: (config: any) => void;
    [key: string]: any;
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup main store mock to handle array-based selectors
    (useMainStore as any).mockImplementation((selectorKeys: string[]) => {
      const store: MainStore = {
        closeModal: mockCloseModal,
        setModalConfig: mockSetModalConfig,
      };

      if (Array.isArray(selectorKeys)) {
        return selectorKeys.reduce((acc: MainStore, key: string) => {
          acc[key] = store[key];
          return acc;
        }, {} as MainStore);
      }

      return store;
    });

    // Setup auth store mock
    (useAuthStore as any).mockImplementation(() => ({
      user: mockUser,
      setUser: mockSetUser,
    }));
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <Onboarding />
      </QueryClientProvider>,
    );
  };

  it('renders initial step with buttons', async () => {
    await act(async () => {
      renderComponent();
    });

    expect(screen.getByText('Skip')).toBeInTheDocument();
    expect(screen.getByText('Continue')).toBeInTheDocument();
  });

  it('handles skip button click', async () => {
    await act(async () => {
      renderComponent();
    });

    const skipButton = screen.getByText('Skip');

    await act(async () => {
      fireEvent.click(skipButton);
    });

    expect(mockSetUser).toHaveBeenCalledWith({
      ...mockUser,
      salina_walkthrough: true,
    });
    expect(mockCloseModal).toHaveBeenCalled();
  });

  it('handles continue button click', async () => {
    renderComponent();

    const continueButton = screen.getByText('Continue');
    fireEvent.click(continueButton);

    expect(mockSetModalConfig).toHaveBeenCalled();
    // Verify the modal config contains UploadModal
    expect(mockSetModalConfig.mock.calls[0][0]).toHaveProperty(
      'modalOpen',
      true,
    );
  });

  it('buttons should be enabled by default', () => {
    renderComponent();

    const skipButton = screen.getByText('Skip');
    const continueButton = screen.getByText('Continue');

    expect(skipButton).not.toBeDisabled();
    expect(continueButton).not.toBeDisabled();
  });
});
