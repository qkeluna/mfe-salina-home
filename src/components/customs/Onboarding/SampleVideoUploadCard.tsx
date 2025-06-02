import Button, { buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { ArrowDownHalfTriangle } from '@/assets/icons';
import PodcastThumbnail from '@/assets/onboarding/PodcastThumbnail.jpg';
import useOnboardingVideoService from '@/dataServices/salina/onboardingVideo';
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
import { cn } from '@/lib/utils';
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
  const [, setImageError] = useState(false);
  // const [searchParams] = useSearchParams();
  const { selectedLanguage } = useSampleVideoStore(['selectedLanguage']);
  const { onboardingVideo } = useOnboardingVideoService();
  const { data: onboardingVideoDetails, isLoading: onboardingVideoLoading } =
    onboardingVideo();
  const [searchParams] = useSearchParams();

  const translationLanguage = searchParams.get('tl');

  const handleUpload = () => {
    if (onSampleSelect) {
      onSampleSelect();
    }

    const baseUrl = `${window.location.origin}/transcriptions/transcription`;
    // eslint-disable-next-line no-underscore-dangle
    const params = `processId=${onboardingVideoDetails?._id}&rid=${onboardingVideoDetails?.chat_room_id}&fileId=${onboardingVideoDetails?.file_id}`;

    // Use different URLs based on whether translation language is selected
    const url = translationLanguage
      ? `${baseUrl}?${params}&translationLanguage=${translationLanguage}&translationService=gpt&onboarding=true`
      : `${baseUrl}?${params}`;

    window.location.href = url;

    if (onSampleComplete) {
      onSampleComplete();
    }
  };

  // Combine external disabled prop with loading state
  const isDisabled = disabled;

  return (
    <div
      className={`w-full space-y-6 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <p className="text-xl md:text-2xl font-semibold text-text-paragraph">
        Try a sample video
      </p>
      <div
        className="flex flex-col sm:flex-row items-center w-full gap-4 border border-stroke-card border-solid rounded-lg bg-background-main min-[1000
      px]:flex-wrap flex-nowrap"
      >
        {/* {onboardingVideoLoading || imageError ? (
          <ThumbnailGenerator
            videoUrl="https://www.youtube.com/embed/cS5hCD-CddY"
            quality="hqdefault"
          />
        ) : ( */}
        <img
          src={PodcastThumbnail}
          alt="thumbnail"
          onError={() => setImageError(true)}
          className="w-full sm:w-28 min-[1000px]:w-28 
           rounded-t-lg sm:rounded-tr-none sm:rounded-l-lg object-cover"
        />
        {/* )} */}

        <div className="w-full">
          {/* {onboardingVideoLoading ? (
            <Skeleton className="w-full h-16" />
          ) : ( */}
          <p className="font-semibold text-text-paragraph">Podcast Show.mp4</p>
          <div className="flex items-center text-xs text-text-paragraph w-full">
            {/* <p>{onboardingVideoDetails?.file_size} MB</p> */}
            <p className="w-fit">93.3 MB</p>
            <Dot className="size-8" />
            <p className="w-fit">
              {/* {secondsToDuration(onboardingVideoDetails?.length_duration!)}{' '} */}
              3 mins 5 sec
            </p>
          </div>
          {/* )} */}
        </div>
      </div>

      <div className="w-full space-y-2">
        <p className="text-text-paragraph">
          Do you want to translate? (optional)
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={isDisabled}>
            <div
              className={cn(
                buttonVariants({
                  variant: 'outline',
                  className:
                    'w-full text-text-paragraph bg-background-main hover:bg-hover-card border-stroke-card hover:text-text-paragraph',
                }),
                'flex items-center justify-between gap-2',
                isDisabled && 'opacity-50 pointer-events-none',
              )}
            >
              <span>{selectedLanguage || 'Select Language'}</span>
              <ArrowDownHalfTriangle className="w-4" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="flex w-full translate-x-4 language-dropdown bg-background-main"
            align="end"
            side="bottom"
          >
            <LanguageDropdown />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Button
        className="w-full"
        onClick={handleUpload}
        disabled={isDisabled || onboardingVideoLoading}
        loading={onboardingVideoLoading}
      >
        Upload
      </Button>
    </div>
  );
};

export default SampleVideoUploadCard;
