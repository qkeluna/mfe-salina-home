/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/no-loop-func */
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { IPart } from '@/lib/typings/ISalina';
import { IFileUploadManifest } from '@/zustand/stores/videoStore';
import { Dispatch, SetStateAction } from 'react';

/**
 * Custom hook for handling video chunking and upload operations
 * Provides utilities for file conversion and chunked uploads
 */
export const useVideoChunk = () => {
  const { promisedUploadRequest } = useUploadVideo();

  /**
   * Converts a Blob file to Base64 string
   * @param file - The Blob file to convert
   * @returns Promise that resolves with the Base64 string
   */
  const fileToBase64 = (file: Blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.addEventListener('load', (e: ProgressEvent<FileReader>) => {
        const base64String =
          e.target && e.target.result && typeof e.target.result === 'string'
            ? e.target.result.split(',')[1]
            : ''; // Remove the data URL prefix
        resolve(base64String);
      });
      reader.onerror = reject;
    });
  };

  /**
   * Converts a Base64 string back to a Blob
   * @param base64 - The Base64 string to convert
   * @param mimeType - The MIME type of the resulting Blob
   * @returns Blob created from the Base64 string
   */
  const base64ToBlob = (base64: string, mimeType: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  /**
   * Handles chunking and uploading of video files
   * @param file - The video file to upload
   * @param urls - Array of presigned URLs for each chunk
   * @param setchunckParts - State setter for tracking uploaded parts
   * @param setuploadManifest - Optional state setter for upload manifest
   * @param cancelSource - Optional cancellation source for aborting uploads
   * @param isCanceled - Optional flag indicating if upload is canceled
   * @param setisCanceled - Optional state setter for cancel status
   * @returns Promise that resolves with the total number of chunks
   */
  const handleChunkVideo = async (
    file: File,
    urls: string[],
    setchunckParts: Dispatch<SetStateAction<IPart[]>>,
    setuploadManifest?: Dispatch<SetStateAction<IFileUploadManifest>>,
    cancelSource?: any,
    isCanceled?: boolean,
    setisCanceled?: Dispatch<SetStateAction<boolean>>,
  ) => {
    console.warn(isCanceled);
    const parts: IPart[] = [];
    // Configure chunk size based on file size and network conditions
    const maxChunkSize = 10 * 1024 * 1024; // 10MB
    const divisor = 10; // Adjust this divisor as needed
    const minChunkSize = 5 * 1024 * 1024;

    const CHUNK_SIZE = Math.min(
      maxChunkSize,
      Math.max(minChunkSize, Math.ceil(file.size / divisor)),
    );

    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let currentChunk = 0;

    try {
      const windowConnection =
        window.navigator.connection ||
        window.navigator.mozConnection ||
        window.navigator.webkitConnection;

      const chunkUploadPromises = [];

      console.warn(
        'Connection: ',
        window.navigator.connection?.effectiveType as any,
      );

      // Recursive function for sequential upload
      const uploadOneByOne = async (i_prop: number) => {
        const i = i_prop;
        const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);

        await promisedUploadRequest(urls[i], chunk, cancelSource)
          .then((etag_value: any) => {
            const new_i = i + 1;
            parts.push({ PartNumber: new_i, ETag: etag_value });

            if (parts.length === totalChunks) {
              setchunckParts(parts);
            }

            if (setuploadManifest) {
              setuploadManifest((prev) => ({
                ...prev,
                chunks: [
                  ...prev.chunks.filter((flt) => flt.index !== new_i),
                  {
                    ...prev.chunks.filter((flt) => flt.index === new_i)[0],
                    isUploaded: true,
                    ETag: etag_value,
                  },
                ],
              }));
            }

            currentChunk++;
            if (i !== urls.length - 1) {
              uploadOneByOne(i + 1);
            }
          })
          .catch((err) => {
            if (err.message.includes('canceled') && setisCanceled) {
              setisCanceled(true);
            }
          });
      };

      // Parallel upload for 4G or unknown connections
      if (
        (windowConnection?.effectiveType as any) === '4g' ||
        (windowConnection?.effectiveType as any) === undefined
      ) {
        for (let i = 0; i < totalChunks; i++) {
          const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);

          if (setuploadManifest) {
            setuploadManifest((prev) => ({
              ...prev,
              chunks: [
                ...prev.chunks,
                {
                  index: i + 1,
                  blob: chunk,
                  uploadURL: urls[i],
                  isUploaded: false,
                  ETag: null,
                },
              ],
            }));
          }

          chunkUploadPromises.push(
            promisedUploadRequest(urls[i], chunk, cancelSource)
              .then((etag_value: any) => {
                const new_i = i + 1;
                parts.push({ PartNumber: new_i, ETag: etag_value });

                if (parts.length === totalChunks) {
                  setchunckParts(parts);
                }

                if (setuploadManifest) {
                  setuploadManifest((prev) => ({
                    ...prev,
                    chunks: [
                      ...prev.chunks.filter((flt) => flt.index !== new_i),
                      {
                        ...prev.chunks.filter((flt) => flt.index === new_i)[0],
                        isUploaded: true,
                        ETag: etag_value,
                      },
                    ],
                  }));
                }
                currentChunk++;
              })
              .catch((err) => {
                if (err.message.includes('canceled') && setisCanceled) {
                  setisCanceled(true);
                }
              }),
          );
        }
      } else {
        // Sequential upload for slower connections
        for (let i = 0; i < totalChunks; i++) {
          const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);

          if (setuploadManifest) {
            setuploadManifest((prev) => ({
              ...prev,
              chunks: [
                ...prev.chunks,
                {
                  index: i + 1,
                  blob: chunk,
                  uploadURL: urls[i],
                  isUploaded: false,
                  ETag: null,
                },
              ],
            }));
          }
        }
        uploadOneByOne(0);
      }
    } catch (ex: any) {
      throw new Error(ex);
    }

    return totalChunks;
  };

  return {
    base64ToBlob,
    fileToBase64,
    handleChunkVideo,
  };
};
