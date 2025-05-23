import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { IOnboardingVideo } from '@/schema/video';
import { ENDPOINTS } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET } = useAxios();

const useOnboardingVideoService = () => {
  const useOnboardingVideo = async () => {
    const salinaToken = JSON.parse(
      localStorage.getItem('unified_salina_user') || '',
    );
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const access_token = salinaToken !== '' ? salinaToken.state.user.token : '';
    const transformedPayload = transformPayload(access_token);
    const response = await GET<IOnboardingVideo>({
      url: ENDPOINTS.ONBOARDING_VIDEO,
      params: {
        token: transformedPayload,
      },
    });

    return response.data;
  };

  const onboardingVideo = () =>
    useQuery<IOnboardingVideo, Error>(
      ['onboarding-video'],
      () => useOnboardingVideo(),
      {
        enabled: true,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
      },
    );

  return {
    useOnboardingVideo,
    onboardingVideo,
  };
};

export default useOnboardingVideoService;
