import { useAxios } from '@/hooks/useAxios';
import { UserData } from '@/lib/typings/IUserDetailsResponse';
import { AUTH } from '@/shared/endpoints/endpoints';

const { PUT } = useAxios();

export const updateUserDetailService = () => {
  const updateUserDetails = async (
    payload?: Partial<UserData & { old_password: string; password: string }>,
  ) => {
    const data = new FormData();

    if (payload?.old_password) {
      data.append('old_password', payload.old_password);
    }

    if (payload?.password) {
      data.append('password', payload.password);
    }

    if (payload?.profile_image) {
      data.append('profile_image', payload?.profile_image);
    }

    if (payload?.username) {
      data.append('username', payload?.username);
    }

    if (payload?.first_name) {
      data.append('first_name', payload.first_name);
    }

    if (payload?.last_name) {
      data.append('last_name', payload.last_name);
    }

    if (payload?.salina_walkthrough !== undefined) {
      data.append('salina_walkthrough', String(payload.salina_walkthrough));
    }

    const response = await PUT({
      url: AUTH.UPDATE_PROFILE,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  };

  return {
    updateUserDetails,
  };
};
