import { CONFIG } from '@/config/config';
import { getNewImageUrl } from '@/lib/utils';

export const getUserAvatar = (
  profileImage: string,
  accessToken: string | null,
): string => {
  if (!profileImage) return '';

  const containsHttps = profileImage.includes('https');

  const finalUrl = containsHttps
    ? profileImage
    : `${CONFIG.API_URL}${!profileImage.startsWith('/') ? '/' : ''}${profileImage}`;

  return getNewImageUrl({ imageUrl: finalUrl, token: accessToken || '' });
};
