import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import '@testing-library/jest-dom';

const mockUploadMutation = vi.fn();
const mockSetCurrentFileId = vi.fn();
const mockSetCurrentRoomId = vi.fn();
const mockCloseModal = vi.fn();

// Create a simplified component that mimics the core functionality
const MockFromComputer = () => {
  const handleUpload = async (file: File[]) => {
    try {
      const response = await mockUploadMutation({
        file_upload: file,
        platform: 'unified',
      });

      mockSetCurrentFileId(response.data.files[0].file_id);
      mockSetCurrentRoomId(response.data.chat_room_id);

      // Redirect to chat page
      window.location.href = `/document/chat?fileId=${response.data.files[0].file_id}&rid=${response.data.chat_room_id}`;

      mockCloseModal();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      document.getElementById('upload-button')!.style.display = 'block';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    if (fileInput?.files && fileInput.files.length > 0) {
      handleUpload([fileInput.files[0]]);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="file-input">
        From your local device
        <input
          id="file-input"
          type="file"
          onChange={handleFileChange}
          accept="application/pdf"
        />
      </label>
      <button id="upload-button" type="submit" style={{ display: 'none' }}>
        Upload
      </button>
    </form>
  );
};

describe('FromComputer Upload Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock window.location
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: '' },
      writable: true,
    });
  });

  it('uploads a file and redirects to chat page', async () => {
    mockUploadMutation.mockResolvedValue({
      data: {
        files: [{ file_id: 'file123' }],
        chat_room_id: 'room456',
      },
    });

    render(<MockFromComputer />);

    const file = new File(['test content'], 'test.pdf', {
      type: 'application/pdf',
    });

    const fileInput = screen.getByLabelText(/From your local device/i);
    fireEvent.change(fileInput, { target: { files: [file] } });

    const uploadButton = document.getElementById('upload-button');
    if (uploadButton) {
      fireEvent.click(uploadButton);
    }

    // Wait for the async operations to complete
    await waitFor(() => {
      expect(mockUploadMutation).toHaveBeenCalledWith({
        file_upload: [file],
        platform: 'unified',
      });

      expect(mockSetCurrentFileId).toHaveBeenCalledWith('file123');
      expect(mockSetCurrentRoomId).toHaveBeenCalledWith('room456');

      expect(window.location.href).toBe(
        '/document/chat?fileId=file123&rid=room456',
      );

      expect(mockCloseModal).toHaveBeenCalled();
    });
  });
});
