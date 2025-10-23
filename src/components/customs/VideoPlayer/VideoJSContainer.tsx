import useVideojsOption from '@/hooks/useVideojsOption';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
import { memo } from 'react';
import VideoPlayer from './VideoPlayer';

type VideoJSContainerProps = {
  url?: string;
};

const VideoJSContainer = ({ url }: VideoJSContainerProps) => {
  const { setVideoJSPlayerRef, videoCurrentTime } = videoPlayerStore([
    'setVideoJSPlayerRef',
    'videoCurrentTime',
  ]);

  const videoOptions = useVideojsOption({ url: url! });

  const handlePlayerReady = (player: videojs.VideoJsPlayer) => {
    setVideoJSPlayerRef(player);
    player.currentTime(videoCurrentTime);
  };

  return (
    <div className="size-full rounded-lg">
      <VideoPlayer options={videoOptions} onReady={handlePlayerReady} />
    </div>
  );
};

export default memo(VideoJSContainer);
