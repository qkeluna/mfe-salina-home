import { useAxios } from '@/hooks/useAxios';
import {
  UserData,
  UserDetailsResponse,
} from '@/lib/typings/IUserDetailsResponse';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';

const { GET } = useAxios();

const getUserDetails = () => {
  const userDetails = async () => {
    // const transformedPayload = transformPayload();

    // const data = new FormData();
    // data.append('access_token', transformedPayload);

    const response = await GET<UserDetailsResponse<UserData>>({
      url: SALINA.AUTHENTICATE_USER,
    });
    return response.data;
  };

  const displayUserDetails = () => {
    return useQuery({
      queryKey: ['salina_userDetails'],
      queryFn: () => userDetails(),
      staleTime: Infinity,
      cacheTime: Infinity,
    });
  };

  return {
    displayUserDetails,
    userDetails,
  };
};

export default getUserDetails;
