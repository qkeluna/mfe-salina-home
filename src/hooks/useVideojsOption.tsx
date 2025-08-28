import { PlayIcon } from '@/assets/icons';
import { Track } from '@/components/customs/VideoPlayer/VideoPlayer';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { useVideoStore } from '@/zustand/stores/videoStore';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Fetches video options based on the provided URL and search parameters.
 * Retrieves VTT links for captions and sets up video player options.
 *
 * @param {Object} params - The parameters for the hook.
 * @param {string} params.url - The URL of the video to be played.
 */
function useVideojsOption({ url }: { url: string }) {
  const [searchParams] = useSearchParams();

  const translationLanguageFromParams = searchParams.get('translationLanguage');

  const { videoDetails } = transcribeStore(['videoDetails']);
  const { status } = useVideoStore(['status']);
  const { translationTargetLanguage, vttLink } = useTranslatedStore([
    'translationTargetLanguage',
    'vttLink',
  ]);

  /**
   * Generates video player options based on current state and parameters.
   * Returns an object containing configuration for the video player.
   */
  const videoOptions = useMemo(() => {
    return {
      autoplay: false,
      controls: true,
      fluid: true,
      enableSmoothSeeking: true,
      experimentalSvgIcons: true,

      icons: {
        play: {
          filled: <PlayIcon className="w-[2rem]" />,
        },
      },

      enableDocumentPictureInPicture: true,
      responsive: true,
      preload: 'auto',
      crossOrigin: 'anonymous',

      controlBar: {
        volumePanel: {
          inline: false,
        },
        timeDivider: true,
        currentTimeDisplay: true,
        durationDisplay: true,
        remainingTimeDisplay: false,

        chaptersButton: true,
        playToggle: false,
        pictureInPictureToggle: true,
      },
      language: 'english',
      userActions: {
        hotkeys: true,
      },

      sources: [
        {
          src: url || '', // Replace with your video URL
          type: 'video/mp4',
        },
      ],

      tracks: [
        vttLink.original && {
          kind: 'captions',
          src: vttLink.original,
          srclang: '',
          label: videoDetails?.transcribe_language,
          mode: 'showing',
        },
        vttLink.translated && {
          kind: 'captions',
          src: vttLink.translated,
          srclang: translationLanguageFromParams || '',
          label: translationTargetLanguage.label,
        },
      ].filter(Boolean) as Track[],
    };
  }, [
    url,
    vttLink,
    videoDetails,
    translationLanguageFromParams,
    translationTargetLanguage,
    status,
  ]);

  return videoOptions;
}

export default useVideojsOption;
