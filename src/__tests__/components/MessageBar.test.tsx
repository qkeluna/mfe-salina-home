import MessageBar from '@/components/customs/MessageBar/MessageBar';
import { ToastProvider } from '@/components/ui/toast';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock window.matchMedia for theme detection
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock necessary hooks and services
vi.mock('react-router-dom', () => ({
  useLocation: () => ({ hash: '' }),
}));

vi.mock('@/hooks/useAudioRecorder', () => ({
  default: () => ({
    transcription: '',
    setTranscription: vi.fn(),
  }),
}));

vi.mock('@/hooks/useUpload', () => ({
  default: () => ({
    handleSelectFile: vi.fn(),
  }),
}));

vi.mock('react-query', () => ({
  useMutation: () => ({
    mutateAsync: vi.fn(),
    isLoading: false,
  }),
}));

// Mock Zustand stores
vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    selectedSearchSource: null,
    setModalConfig: vi.fn(),
    selectedModelObject: null,
  }),
}));

vi.mock('@/zustand/stores/fileStore', () => ({
  useFileStore: () => ({
    fileList: [],
    setFileList: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/AppEvents', () => ({
  useAppEvents: () => ({
    reset: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/logStore', () => ({
  useLogStore: () => ({
    logsParameter: null,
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

vi.mock('@/core/services/TranscoderRegistry', () => ({
  terminateAllActiveTranscoder: vi.fn(),
}));

// Mock child components to avoid complex dependencies
vi.mock('@/components/customs/Searchbar/ModelSelection', () => ({
  default: () => <div data-testid="model-selection">Model Selection</div>,
}));

vi.mock('@/components/customs/Searchbar/SearchContent', () => ({
  default: () => <div data-testid="search-content">Search Content</div>,
}));

vi.mock('@/components/customs/Mic/MicButton', () => ({
  default: ({
    height,
    width,
    isDisabled,
  }: {
    height: number;
    width: number;
    isDisabled: boolean;
  }) => (
    <button
      type="button"
      data-testid="mic-button"
      disabled={isDisabled}
      style={{ height, width }}
    >
      Mic Button
    </button>
  ),
}));

vi.mock('@/components/customs/Wrappers/TooltipWrapper', () => ({
  default: ({
    children,
    content,
  }: {
    children: React.ReactNode;
    content: string;
  }) => <div title={content}>{children}</div>,
}));

const renderMessageBar = () => {
  return render(
    <ToastProvider>
      <MessageBar />
    </ToastProvider>,
  );
};

describe('MessageBar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the message bar component', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveAttribute('placeholder', 'Ask me anything...');
  });

  it('handles text input in the textarea', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello world' } });

    expect(textarea).toHaveValue('Hello world');
  });

  it('renders action buttons', () => {
    renderMessageBar();

    // Check for source button using id
    const sourceButton = document.getElementById('source-button-home');
    expect(sourceButton).toBeInTheDocument();

    // Check for mic button
    const micButton = screen.getByTestId('mic-button');
    expect(micButton).toBeInTheDocument();

    // Check for send button
    const sendButton = screen.getByRole('button', { name: /send/i });
    expect(sendButton).toBeInTheDocument();
  });

  it('send button is disabled when textarea is empty', () => {
    renderMessageBar();

    const sendButton = screen.getByRole('button', { name: /send/i });
    expect(sendButton).toBeDisabled();
  });

  it('send button is enabled when textarea has content', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(textarea, { target: { value: 'Hello world' } });
    expect(sendButton).toBeEnabled();
  });

  it('handles Enter key press without Shift', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello world' } });

    // Check that Enter key can be pressed without errors
    fireEvent.keyDown(textarea, { key: 'Enter' });

    // The textarea should still contain the content since mutations are mocked
    expect(textarea).toHaveValue('Hello world');
  });

  it('handles Shift+Enter to add new line', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Hello' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

    // Should not clear the textarea on Shift+Enter
    expect(textarea).toHaveValue('Hello');
  });

  it('renders all necessary UI elements', () => {
    renderMessageBar();

    // Check for textarea
    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeInTheDocument();

    // Check for source button
    const sourceButton = document.getElementById('source-button-home');
    expect(sourceButton).toBeInTheDocument();

    // Check for model selection
    const modelSelection = screen.getByTestId('model-selection');
    expect(modelSelection).toBeInTheDocument();
  });

  it('renders model selection component', () => {
    renderMessageBar();

    const modelSelection = screen.getByTestId('model-selection');
    expect(modelSelection).toBeInTheDocument();
  });

  it('handles focus and blur events without errors', () => {
    renderMessageBar();

    const textarea = screen.getByRole('textbox');

    // Test that focus and blur events can be triggered without errors
    expect(() => {
      fireEvent.focus(textarea);
      fireEvent.blur(textarea);
    }).not.toThrow();
  });
});
