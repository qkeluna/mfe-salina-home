import Button from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ArrowDownHalfTriangle } from '@/assets/icons';
import PodcastThumbnail from '@/assets/onboarding/PodcastThumbnail.jpg';
import { Skeleton } from '@/components/ui/skeleton';
import useOnboardingVideoService from '@/dataServices/salina/onboardingVideo';
import ThumbnailGenerator from '@/hooks/useThumbnailGenerator';
import { secondsToDuration } from '@/lib/helpers/stringHelpers';
import { useSampleVideoStore } from '@/zustand/stores/sampleVideoStore';
import { Dot } from 'lucide-react';
import { useState } from 'react';
// import {
//   LanguageDropdown,
//   persistAudioBase64IDB,
//   persistVideoBase64IDB,
// } from './LanguageDropdown';
// import { useCreateVideoChatService } from '@/dataServices/salina';
// import { IPushAudioToSieve } from '@/lib/typings/ISalina';
import { useSearchParams } from 'react-router-dom';
import { LanguageDropdown } from './LanguageDropdown';

interface Props {
  disabled?: boolean;
  onSampleSelect?: () => void;
  onSampleComplete?: () => void;
}

const SampleVideoUploadCard = ({
  disabled,
  onSampleSelect,
  onSampleComplete,
}: Props) => {
  const [imageError, setImageError] = useState(false);
  // const [searchParams] = useSearchParams();
  const { selectedLanguage } = useSampleVideoStore(['selectedLanguage']);
  const { onboardingVideo } = useOnboardingVideoService();
  const { data: onboardingVideoDetails, isLoading: onboardingVideoLoading } =
    onboardingVideo();
  const [searchParams] = useSearchParams();

  const translationLanguage = searchParams.get('tl');

  // const PushToSieveProcess = async (presigned_url: string) => {
  //   try {
  //     const createPayload = {
  //       transcription_id: onboardingVideoDetails?.sample_id,
  //       file_size: onboardingVideoDetails?.file_size,
  //       platform: 'unified' as const,
  //       file_name: onboardingVideoDetails?.file_name,
  //       file: {
  //         type: 'video',
  //         transcription_name: onboardingVideoDetails?.file_name,
  //       },
  //     };

  //     const { useCreateVideoChat } = useCreateVideoChatService();
  //     const createResponse = (await useCreateVideoChat(createPayload)) as {
  //       success: boolean;
  //       data?: {
  //         file_id: string;
  //       };
  //     };

  //     if (!createResponse?.success) {
  //       throw new Error('Failed to create video chat.');
  //     }

  //     if (!createResponse?.data?.file_id) {
  //       throw new Error('File ID is missing in the create response.');
  //     }

  //     const fileID = createResponse.data.file_id;

  //     const pushPayload: IPushAudioToSieve = {
  //       process_id: onboardingVideoDetails?.sample_id,
  //       transcriber: 'assemblyai',
  //       url: presigned_url,
  //       diarized: false,
  //       file_id: fileID,
  //     };

  //     const pushResponse = await pushAudioToSieve(pushPayload);

  //     // if (!pushResponse?.success) {
  //     //   throw new Error('Failed to push audio to Sieve.');
  //     // }

  //     // if (videoBase64 && audioBase64) {
  //     //   const videoUrl = URL.createObjectURL(videoBase64 as Blob);
  //     //   const audioUrl = URL.createObjectURL(audioBase64 as Blob);

  //     //   await Promise.all([
  //     //     persistVideoDataIDB(processID, {
  //     //       id: processID,
  //     //       audio_url: audioUrl,
  //     //       file_name: files[0]?.title || 'input.mp4',
  //     //       source_file_type: files[0]?.type || 'video',
  //     //       created_at: '',
  //     //       thumbnail: '',
  //     //       video_url: videoUrl,
  //     //     }),
  //     //     persistVideoBase64IDB(processID, videoBase64),
  //     //     persistAudioBase64IDB(processID, audioBase64),
  //     //   ]);

  //     //   setTimeout(() => {
  //     //     if (CONFIG.SALINA_API_URL) {
  //     //       window.location.href = `${CONFIG.SALINA_API_URL}/${
  //     //         fromChat === 'chat'
  //     //           ? `chat?rid=${rid}&processId=${processID}`
  //     //           : `video/transcription?processId=${processID}`
  //     //       }`;
  //     //     }
  //     //   }, 2000);
  //     // }
  //   } catch (pushError) {
  //     console.error('Error in PushToSieveProcess:', pushError);
  //   }
  // };

  const handleUpload = () => {
    if (onSampleSelect) {
      onSampleSelect();
    }
    // eslint-disable-next-line no-underscore-dangle
    window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${onboardingVideoDetails?._id}&tmpFileId=${onboardingVideoDetails?.file_id}&rid=${onboardingVideoDetails?.chat_room_id}&translationLanguage=${translationLanguage}&translationService=gpt&onboarding=true`;
    // eslint-disable-next-line no-underscore-dangle
    // window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${onboardingVideoDetails?._id}${translationLanguage === null ? '' : `&translationLanguage=${translationLanguage}&translationService=gpt`}&sv`;
    if (onSampleComplete) {
      onSampleComplete();
    }
  };

  // Combine external disabled prop with loading state
  const isDisabled = disabled || onboardingVideoLoading;

  return (
    <div
      className={`w-full space-y-6 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <p className="text-[1.875rem] font-semibold text-text-paragraph">
        Try a sample video
      </p>
      <div className="flex items-center gap-4 border border-stroke-card border-solid rounded-lg bg-background-main">
        {onboardingVideoLoading || imageError ? (
          <ThumbnailGenerator
            videoUrl="https://www.youtube.com/embed/cS5hCD-CddY"
            quality="hqdefault"
          />
        ) : (
          <img
            src={PodcastThumbnail}
            alt="thumbnail"
            onError={() => setImageError(true)}
            className="rounded-tl-lg rounded-bl-lg w-36 object-cover"
          />
        )}

        <div>
          {onboardingVideoLoading ? (
            <Skeleton className="w-full h-16" />
          ) : (
            <>
              <p className="font-semibold text-text-paragraph">
                {onboardingVideoDetails?.file_name}
              </p>
              <div className="flex items-center text-sm text-text-paragraph">
                {/* <p>{onboardingVideoDetails?.file_size} MB</p> */}
                <p>93.3 MB</p>
                <Dot className="size-8" />
                <p>
                  {secondsToDuration(onboardingVideoDetails?.length_duration!)}{' '}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="w-full space-y-2">
        <p className="text-text-paragraph">
          Do you want to translate? (optional)
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center w-full gap-2 focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none">
            <Button
              variant="outline"
              icon={<ArrowDownHalfTriangle className="w-4" />}
              childClass="flex-row-reverse justify-between"
              className="w-full text-text-paragraph bg-background-main hover:bg-hover-card border-stroke-card hover:text-text-paragraph"
              disabled={isDisabled}
            >
              {selectedLanguage || 'Select Language'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="flex w-full translate-x-4 language-dropdown bg-background-main"
            align="end"
          >
            <LanguageDropdown />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Button className="w-full" onClick={handleUpload} disabled={isDisabled}>
        Upload
      </Button>
    </div>
  );
};

export default SampleVideoUploadCard;
