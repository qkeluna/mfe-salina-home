import '@testing-library/jest-dom';
import HomeCard from '@/components/customs/Home/HomeCard';
import { ThemeProvider } from '@/providers';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';

// Mock image import
vi.mock('@/assets/transcribe.webp', () => ({
  default: 'mocked-image-path',
}));

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // Deprecated
    removeListener: vi.fn(), // Deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

describe('HomeCard', () => {
  const mockAction = vi.fn();

  const renderComponent = (props = {}) => {
    return render(
      <ThemeProvider defaultTheme="dark" storageKey="theme">
        <HomeCard
          id="first-block"
          img="mocked-image-path"
          text="Upload and transcribe a video for me"
          action={mockAction}
          {...props}
        />
      </ThemeProvider>,
    );
  };

  beforeEach(() => {
    mockAction.mockClear();
  });

  it('renders with correct text and image', () => {
    renderComponent();

    const card = screen.getByTestId('first-block');
    expect(card).toBeInTheDocument();

    const text = screen.getByText('Upload and transcribe a video for me');
    expect(text).toBeInTheDocument();

    const image = screen.getByRole('img');
    expect(image).toHaveAttribute('src', 'mocked-image-path');
  });

  it('calls action function when clicked', () => {
    renderComponent();

    const card = screen.getByTestId('first-block');
    fireEvent.click(card);

    expect(mockAction).toHaveBeenCalledTimes(1);
  });

  it('HomeCard has a focusable button', () => {
    renderComponent();

    const button = screen.getByRole('button', {
      name: '',
    });

    expect(button).toBeInTheDocument();

    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it('clicking the card triggers the action function', () => {
    renderComponent();

    const card = screen.getByTestId('first-block');
    fireEvent.click(card);

    expect(mockAction).toHaveBeenCalledTimes(1);
  });
});
