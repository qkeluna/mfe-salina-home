import { useAxios } from '@/hooks/useAxios';

const { GET } = useAxios();

const resourcesAPIProxyService = async (url: string) => {
  const apiProxy = window.location.origin.includes('localhost')
    ? 'https://mfe-staging.salina.app/resources/u/r/load/?url='
    : `${window.location.origin}/resources/u/r/load/?url=`;

  const response: any = await GET({
    url: `${apiProxy}${url}`,
    responseType: 'arraybuffer',
  });

  const base64 = btoa(String.fromCharCode(...new Uint8Array(response.data)));
  return `data:image/jpeg;base64,${base64}`;
};

export default resourcesAPIProxyService;
