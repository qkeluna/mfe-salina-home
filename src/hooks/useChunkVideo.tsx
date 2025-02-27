/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-plusplus */
/* eslint-disable @typescript-eslint/no-loop-func */
import { Dispatch, SetStateAction } from 'react';
import { IPart } from '@/lib/typings/ISalina';
import { useUploadVideo } from '@/dataServices/salina/new-workflow/uploadVideo';
import { IFileUploadManifest } from '@/zustand/stores/videoStore';

export const useVideoChunk = () => {
  const { promisedUploadRequest } = useUploadVideo();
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

  // Helper function to convert a Base64 string to a Blob
  const base64ToBlob = (base64: string, mimeType: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  };

  const handleChunkVideo = async (
    file: File,
    urls: string[],
    setchunckParts: Dispatch<SetStateAction<IPart[]>>,
    setuploadManifest?: Dispatch<SetStateAction<IFileUploadManifest>>,
    cancelSource?: any,
    isCanceled?: boolean,
    setisCanceled?: Dispatch<SetStateAction<boolean>>,
  ) => {
    console.log(isCanceled);
    const parts: IPart[] = [];
    // new chunking block
    const maxChunkSize = 10 * 1024 * 1024; // 10MB
    const divisor = 10; // Adjust this divisor as needed
    const minChunkSize = 1 * 1024 * 1024;

    const CHUNK_SIZE = Math.min(
      maxChunkSize,
      Math.max(minChunkSize, Math.ceil(file.size / divisor)),
    ); // was fixed to 10MB (10 * 1024 * 1024) chunks

    // console.log(CHUNK_SIZE);
    // end of new chunking block
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let currentChunk = 0;

    try {
      // const urls = await Promise.all(presigned_url);
      const windowConnection =
        window.navigator.connection ||
        window.navigator.mozConnection ||
        window.navigator.webkitConnection;

      const chunkUploadPromises = [];

      console.log(
        'Connection: ',
        window.navigator.connection?.effectiveType as any,
      );

      const uploadOneByOne = async (i_prop: number) => {
        const i = i_prop;
        const chunk = file.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);

        // if (setuploadManifest) {
        //   setuploadManifest((prev) => ({
        //     ...prev,
        //     chunks: [
        //       ...prev.chunks,
        //       {
        //         index: i + 1,
        //         blob: chunk,
        //         uploadURL: urls[i],
        //         isUploaded: false,
        //       },
        //     ],
        //   }));
        // }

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

            // console.log("PARTS: ", parts);
            // console.log({ PartNumber: new_i, ETag: etag_value });
            currentChunk++; // Increment counter for each successfully uploaded chunk
            //   progressElement.innerHTML = `${currentChunk} / ${totalChunks}`; // Update progress element
            // console.log('Length Check', i, urls.length);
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
                // console.log("PARTS: ", parts);
                // console.log({ PartNumber: new_i, ETag: etag_value });
                currentChunk++; // Increment counter for each successfully uploaded chunk
                //   progressElement.innerHTML = `${currentChunk} / ${totalChunks}`; // Update progress element
              })
              .catch((err) => {
                if (err.message.includes('canceled') && setisCanceled) {
                  setisCanceled(true);
                }
              }),
            // sendChunk(urls[i], chunk).then((etag_value) => {
            //   parts.push({ PartNumber: i + 1, ETag: etag_value });
            //   currentChunk++; // Increment counter for each successfully uploaded chunk
            //   //   progressElement.innerHTML = `${currentChunk} / ${totalChunks}`; // Update progress element
            // }),
          );
        }
      } else {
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

      // setchunckParts(parts);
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
