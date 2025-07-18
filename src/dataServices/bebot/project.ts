import { useAxios } from '@/hooks/useAxios';
import { IAddProjectRequestPayload } from '@/lib/typings/IBebotProject';
import { IResponse } from '@/lib/typings/ICommon';
import { BEBOT } from '@/shared/endpoints/endpoints';
import { useInfiniteQuery, useMutation, useQuery } from 'react-query';

const { GET, POST, DELETE } = useAxios();

export const useProjectService = () => {
  const createProject = async (payload: IAddProjectRequestPayload) => {
    const response = await POST<IResponse>({
      url: BEBOT.PROJECT.CREATE,
      data: {
        name: payload.project_name,
        description: payload.description || '',
        files: [],
        chat_room_ids: [],
      },
    });
    return response.data;
  };

  const useCreateProject = () => {
    return useMutation(createProject);
  };

  const getProjects = async (params: { page: number; per_page: number }) => {
    const response = await GET<IResponse>({
      url: BEBOT.PROJECT.GET,
      params,
    });
    return response.data;
  };

  const useGetProjects = (params: { page: number; per_page: number }) => {
    return useQuery(['projects', params], () => getProjects(params));
  };

  const useGetInfiniteProjects = (per_page: number) => {
    return useInfiniteQuery(
      ['infiniteProjects'],
      ({ pageParam = 1 }) => getProjects({ page: pageParam, per_page }),
      {
        getNextPageParam: (lastPage, pages) => {
          if (!lastPage?.data || lastPage.data.length < per_page)
            return undefined;
          return pages.length + 1;
        },
        staleTime: Infinity,
      },
    );
  };

  const deleteProject = async (projectId: string) => {
    const response = await DELETE<any, IResponse>({
      url: BEBOT.PROJECT.DELETE,
      params: { project_id: projectId },
    });
    return response.data;
  };

  const useDeleteProject = () => {
    return useMutation(deleteProject);
  };

  const updateProject = async (payload: {
    project_id: string;
    project_name: string;
  }) => {
    const response = await POST<IResponse>({
      url: BEBOT.PROJECT.UPDATE,
      data: payload,
    });
    return response.data;
  };

  const useUpdateProject = () => {
    return useMutation(updateProject);
  };

  return {
    useCreateProject,
    useGetProjects,
    useGetInfiniteProjects,
    useDeleteProject,
    useUpdateProject,
  };
};
