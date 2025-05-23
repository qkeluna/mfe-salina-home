import Button from '@/components/ui/button';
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
      <p className="text-[1.875rem] font-semibold text-text-paragraph">
        Try a sample video
      </p>
      <div className="flex items-center gap-4 border border-stroke-card border-solid rounded-lg bg-background-main">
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
          className="rounded-tl-lg rounded-bl-lg w-36 object-cover"
        />
        {/* )} */}

        <div>
          {/* {onboardingVideoLoading ? (
            <Skeleton className="w-full h-16" />
          ) : ( */}
          <p className="font-semibold text-text-paragraph">Podcast Show.mp4</p>
          <div className="flex items-center text-sm text-text-paragraph">
            {/* <p>{onboardingVideoDetails?.file_size} MB</p> */}
            <p>93.3 MB</p>
            <Dot className="size-8" />
            <p>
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
