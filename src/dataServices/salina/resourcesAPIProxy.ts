import { useAxios } from '@/hooks/useAxios';

const { GET } = useAxios();

const resourcesAPIProxyService = async (url: string) => {
  const apiProxy = window.location.origin.includes('localhost')
    ? 'https://mfe-staging.salina.app/resources/u/r/load/?url='
    : `${window.location.origin}/resources/u/r/load/?url=`;

  const response = await GET({
    url: `${apiProxy}${url}`,
  });

  return response.data;
};

export default resourcesAPIProxyService;
