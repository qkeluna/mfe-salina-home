import React, { useEffect, useState } from 'react';

interface ThumbnailGeneratorProps {
  videoUrl: string;
  quality?:
    | 'default'
    | 'hqdefault'
    | 'mqdefault'
    | 'sddefault'
    | 'maxresdefault';
}

const ThumbnailGenerator: React.FC<ThumbnailGeneratorProps> = ({
  videoUrl,
  quality = 'hqdefault',
}) => {
  const [thumbnail, setThumbnail] = useState<string | null>(null);

  useEffect(() => {
    const getYouTubeVideoId = (url: string): string | null => {
      const regExp =
        // eslint-disable-next-line no-useless-escape
        /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11 ? match[2] : null;
    };

    const videoId = getYouTubeVideoId(videoUrl);

    if (videoId) {
      const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
      setThumbnail(thumbnailUrl);
    } else {
      console.error('Invalid YouTube URL');
    }
  }, [videoUrl, quality]);

  return (
    <div>
      {thumbnail ? (
        <img
          className="w-28 rounded-bl-lg rounded-tl-lg"
          src={thumbnail}
          alt="Video Thumbnail"
        />
      ) : (
        <p>Loading thumbnail...</p>
      )}
    </div>
  );
};

export default ThumbnailGenerator;
