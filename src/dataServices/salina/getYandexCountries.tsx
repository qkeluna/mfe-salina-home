import { useAxios } from '@/hooks/useAxios';
import { useQuery } from 'react-query';

const { GET } = useAxios();

/**
 * Fetches supported languages from the Yandex API.
 *
 * @returns {Object} An object containing the function to get supported languages.
 */
export const useYandexCountries = () => {
  /**
   * Fetches supported languages from the Yandex API.
   * Returns an array of supported languages or an empty array if the response is not valid.
   */
  const getYandexSupportedLanguagesDao = async () => {
    const response = await GET<any>({
      url: `${window.location.origin}${import.meta.env.BASE_URL}/yandex.json`,
    });
    return Array.isArray(response.data) ? response.data : [];
  };

  /**
   * Retrieves the supported languages using a query.
   * Utilizes React Query to manage the fetching state.
   */
  const getYandexSupportedLanguages = () => {
    return useQuery(['yandex'], () => getYandexSupportedLanguagesDao(), {
      staleTime: Infinity,
    });
  };

  return {
    getYandexSupportedLanguages,
  };
};
