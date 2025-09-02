/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Home } from '@/pages/mainpages';
import '@testing-library/jest-dom';
import { fireEvent, screen } from '@testing-library/react';
import { vi } from 'vitest';
// Use the custom render with providers
import { render } from '../test-utils';

// Mock necessary dependencies
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/', hash: '' }),
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('@/components/customs/Home/HomeCard', () => ({
  default: ({
    id,
    text,
    action,
  }: {
    id: string;
    text: string;
    action: () => void;
  }) => (
    <div data-testid={id} onClick={action}>
      {text}
    </div>
  ),
}));

vi.mock('@/components/customs/MessageBar/MessageBar', () => ({
  default: () => <div data-testid="home-searchbar">Message Bar</div>,
}));

vi.mock('@/components/customs/Agents/PopularAgents', () => ({
  default: ({ sort }: { sort: string }) => (
    <div data-testid={`popular-agents-${sort}`}>Popular Agents</div>
  ),
}));

vi.mock('@/zustand/stores/fileStore', () => ({
  useFileStore: () => ({
    setCurrentFileId: vi.fn(),
    currentFileId: '',
  }),
}));

vi.mock('@/zustand/stores/chatRoomStore', () => ({
  useChatroomStore: () => ({
    setCurrentRoomId: vi.fn(),
    currentRoomId: '',
  }),
}));

vi.mock('@/zustand/stores/AppEvents', () => ({
  useAppEvents: () => ({
    reset: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/onboardingStore', () => ({
  useOnboardingStore: () => ({
    onBoardingValues: {},
  }),
}));

vi.mock('@/zustand/stores/authStore', () => ({
  useAuthStore: () => ({
    user: { username: 'TestUser' },
    setUser: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/uploadStore', () => ({
  useUploadStore: () => ({
    uploadToApp: { UploadedFiles: [] },
    clearUploadToApp: vi.fn(),
  }),
}));

vi.mock('@/dataServices/salina/getUserDetails', () => ({
  default: () => ({
    displayUserDetails: () => ({
      data: { username: 'TestUser' },
    }),
  }),
}));

// Mock the stores
const mockSetModalConfig = vi.fn();

// Mock useMainStore with selector array
vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: (selectors: string[]) => {
    // Return only the selected properties
    const store = {
      setModalConfig: mockSetModalConfig,
      openUploadVideoModal: false,
      setOpenUploadVideoModal: vi.fn(),
    };

    if (!selectors || selectors.length === 0) {
      return store;
    }

    return selectors.reduce((acc: any, selector: string) => {
      if (selector in store) {
        acc[selector] = store[selector as keyof typeof store];
      }
      return acc;
    }, {});
  },
}));

describe('Home Page', () => {
  const renderComponent = () => {
    return render(<Home />);
  };

  it('renders the home page with greeting', () => {
    renderComponent();

    // Check for greeting with username
    expect(screen.getByText(/Hello TestUser/i)).toBeInTheDocument();
    expect(screen.getByText(/How can I help you today?/i)).toBeInTheDocument();
  });

  it('renders the first HomeCard for video transcription', () => {
    renderComponent();

    const firstCard = screen.getByTestId('first-block');
    expect(firstCard).toBeInTheDocument();
    expect(
      screen.getByText('Upload and transcribe a video for me'),
    ).toBeInTheDocument();
  });

  it('opens modal when clicking on first HomeCard', () => {
    render(<Home />);

    const firstCard = screen.getByTestId('first-block');
    fireEvent.click(firstCard);

    expect(mockSetModalConfig).toHaveBeenCalled();
  });

  it('renders the search bar', () => {
    renderComponent();

    const searchBar = screen.getByTestId('home-searchbar');
    expect(searchBar).toBeInTheDocument();
  });

  // TODO: Add test for popular agents sections once the agents are added back to the home page
  // it('renders popular agents sections', () => {
  //   renderComponent();

  //   // Check for agent components
  //   expect(
  //     screen.getByTestId('popular-agents-top_all_time'),
  //   ).toBeInTheDocument();
  //   expect(screen.getByTestId('popular-agents-rising')).toBeInTheDocument();
  //   expect(screen.getByTestId('popular-agents-hot_agents')).toBeInTheDocument();
  // });
});
