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

  // const videoOptions = useMemo(() => {
  //   return useVideojsOption({ url: url! });
  // }, [url]);

  const videoOptions = useVideojsOption({ url: url! });

  // const videoOptions = useCallback(()   => {
  //   return useVideojsOption({ url: url! });
  // }, [url]);

  const handlePlayerReady = (player: videojs.VideoJsPlayer) => {
    setVideoJSPlayerRef(player);
    player.currentTime(videoCurrentTime);
  };

  return (
    <div className="size-full rounded-lg">
      {/* <h1>My Video Player</h1> */}
      <VideoPlayer options={videoOptions} onReady={handlePlayerReady} />
    </div>
  );
};

export default memo(VideoJSContainer);
