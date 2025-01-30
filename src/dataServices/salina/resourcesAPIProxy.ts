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

  const contentType =
    response.headers['content-type'] || 'application/octet-stream';

  const uint8Array = new Uint8Array(response.data);
  let binary = '';
  for (let i = 0; i < uint8Array.length; i += 1024) {
    binary += String.fromCharCode(...uint8Array.slice(i, i + 1024));
  }
  const base64 = btoa(binary);

  return `data:${contentType};base64,${base64}`;
};

export default resourcesAPIProxyService;
