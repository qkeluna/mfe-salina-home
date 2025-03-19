import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { ToastProvider } from '@/components/ui/toast';
import { ThemeProvider } from '@/providers';
import CustomTextArea from '@/components/customs/Searchbar/CustomTextarea';

// Mock necessary hooks and services
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/chat' }),
  useNavigate: () => vi.fn(),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

vi.mock('@/hooks/useAudioRecorder', () => ({
  default: () => ({
    isAudioRecording: false,
    isSTTLoading: false,
    transcription: '',
    handleRecord: vi.fn(),
    handleStopRecord: vi.fn(),
    setTranscription: vi.fn(),
  }),
}));

vi.mock('@/hooks/useUrlValidator', () => ({
  useUrlValidator: () => ({
    getVideoMetadata: vi.fn(),
    result: null,
    isLoadingLinkMetaData: false,
    isSuccess: false,
    isValidationSuccess: false,
    reset: vi.fn(),
  }),
}));

// Mock Zustand stores
vi.mock('@/zustand/stores/chatRoomStore', () => ({
  useChatroomStore: () => ({
    setCurrentRoomId: vi.fn(),
    currentRoomId: null,
  }),
}));

vi.mock('@/zustand/stores/chatStore', () => ({
  useChatStore: () => ({
    setIsUploadingFile: vi.fn(),
    messageId: '123',
  }),
}));

vi.mock('@/zustand/stores/fileStore', () => ({
  useFileStore: () => ({
    fileList: [],
    setCurrentFileId: vi.fn(),
    setMultipleFileId: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    setSearchPopoverOpen: vi.fn(),
    setSelectedPlatform: vi.fn(),
    setIsFileUploadLoading: vi.fn(),
    setShowFilesSidebar: vi.fn(),
    selectedSearchSource: null,
    generateImage: false,
  }),
}));

vi.mock('@/zustand/stores/logStore', () => ({
  useLogStore: () => ({
    logsParameter: { ip: '127.0.0.1' },
  }),
}));

vi.mock('@/zustand/stores/chatBotBuilderStore', () => ({
  useChatBotBuilderStore: () => ({
    isChatBotBuilderCreated: true,
  }),
}));

vi.mock('@/zustand/stores/uploadStore', () => ({
  useUploadStore: () => ({
    setUploadToApp: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/transcribeStore', () => ({
  transcribeStore: () => ({
    setVideoLink: vi.fn(),
  }),
}));

// Mock services
vi.mock('@/dataServices/bebot/chatroom', () => ({
  bebotChatroomService: () => ({
    createChatRoom: vi.fn(),
  }),
}));

vi.mock('@/dataServices/bebot/upload', () => ({
  bebotUploadService: () => ({
    upload: vi.fn(),
  }),
}));

vi.mock('@/dataServices/buboy/contextClear', () => ({
  useContextClearService: () => ({
    clearContext: vi.fn(),
  }),
}));

// Mock react-query
vi.mock('react-query', () => ({
  useMutation: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ data: '123' }),
    isLoading: false,
  }),
  useQueryClient: () => ({
    invalidateQueries: vi.fn(),
  }),
}));

// Mock window.location
const originalLocation = window.location;
beforeAll(() => {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { href: '', origin: 'http://localhost:3000' },
  });
});

afterAll(() => {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: originalLocation,
  });
});

describe('CustomTextArea', () => {
  const renderComponent = (props = {}) => {
    return render(
      <ThemeProvider defaultTheme="dark" storageKey="theme">
        <ToastProvider>
          <CustomTextArea {...props} />
        </ToastProvider>
      </ThemeProvider>,
    );
  };

  it('renders with default placeholder', () => {
    renderComponent();
    const textarea = screen.getByPlaceholderText(/ask me anything.../i);
    expect(textarea).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    const customPlaceholder = 'Test your chatbot here';
    renderComponent({ placeholder: customPlaceholder });
    const textarea = screen.getByPlaceholderText(customPlaceholder);
    expect(textarea).toBeInTheDocument();
  });

  it('allows typing in the textarea', async () => {
    renderComponent();
    const textarea = screen.getByRole('textbox');

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    expect(textarea).toHaveValue('Hello world');
  });

  it('disables send button when textarea is empty', () => {
    renderComponent();
    const sendButton = screen.getByTestId('send-button-home-test');

    expect(sendButton).toHaveClass('bg-placeholder-main/20');
  });

  it('enables send button when text is entered', () => {
    renderComponent();
    const textarea = screen.getByRole('textbox');
    const sendButton = screen.getByTestId('send-button-home-test');

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    expect(sendButton).not.toBeDisabled();
  });

  it('triggers send action if Enter key is pressed', async () => {
    const handleChat = vi.fn();
    const setMessages = vi.fn();

    renderComponent({
      isAgentChat: true,
      handleChat,
      setMessages,
      isEditMode: true,
      agentStatus: 'Success',
    });

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    fireEvent.keyDown(textarea, { key: 'Enter' });

    await waitFor(() => {
      expect(handleChat).toHaveBeenCalledWith('Hello world');
    });
  });

  it('does not trigger send action if Shift+Enter is pressed', async () => {
    const handleChat = vi.fn();
    const setMessages = vi.fn();

    renderComponent({
      isAgentChat: true,
      handleChat,
      setMessages,
      isEditMode: true,
      agentStatus: 'Success',
    });

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

    expect(handleChat).not.toHaveBeenCalled();
  });

  it('triggers send action if send button is clicked', async () => {
    const handleChat = vi.fn();
    const setMessages = vi.fn();

    renderComponent({
      isAgentChat: true,
      handleChat,
      setMessages,
      isEditMode: true,
      agentStatus: 'Success',
    });

    const textarea = screen.getByRole('textbox');
    const sendButton = screen.getByTestId('send-button-home-test');

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(handleChat).toHaveBeenCalledWith('Hello world');
    });
  });

  it('handles multiline input correctly', () => {
    const setClientHeight = vi.fn();
    renderComponent({ setClientHeight });

    const textarea = screen.getByRole('textbox');

    fireEvent.change(textarea, {
      target: {
        value: 'Line 1\nLine 2\nLine 3',
      },
    });

    // Check if setClientHeight was called
    expect(setClientHeight).toHaveBeenCalled();
  });

  it('navigates to a new URL when creating chatroom', async () => {
    renderComponent();
    const textarea = screen.getByRole('textbox');
    const sendButton = screen.getByTestId('send-button-home-test');

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    fireEvent.click(sendButton);

    // Check if window.location.href would be updated
    await waitFor(() => {
      expect(window.location.href).toContain('search=true');
    });
  });
});
