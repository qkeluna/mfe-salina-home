import { useAxios } from '@/hooks/useAxios';
import { useQuery } from 'react-query';

const { GET } = useAxios();

/**
 * Fetches supported languages from the Sieve API.
 *
 * @returns {Object} An object containing the function to get supported languages.
 */
export const useSieveSupportedLanguages = () => {
  /**
   * Retrieves supported languages data from the Sieve API.
   *
   * @returns {Promise<any>} The response data containing supported languages.
   */
  const getSieveSupportedLanguagesDao = async () => {
    const response = await GET<any>({
      url: `${window.location.origin}${import.meta.env.BASE_URL}/sieve.json`,
    });
    return response.data;
  };

  /**
   * Queries the supported languages using React Query.
   *
   * @returns {Object} The query object for supported languages.
   */
  const getSieveSupportedLanguages = () => {
    return useQuery(['sieve'], () => getSieveSupportedLanguagesDao(), {
      staleTime: Infinity,
    });
  };

  return {
    getSieveSupportedLanguages,
  };
};
