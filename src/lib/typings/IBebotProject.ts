// import { ResponseMetaPaginationSchema } from '@/schema/common';
// import { z } from 'zod';
// import { FoldersSort, FolderType, IFolder } from './IBebotFolder';

export interface IProjectFile {
  project_id: string;
  project_name: string;
  page: number;
  per_page: number;
}

// export type FolderType = 'chat_room' | 'agent' | 'notes' | 'file';

// export type IFolder = {
//   date_created: string;
//   date_updated: null | string;
//   files: Array<IFolderFile>;
//   agents: Array<IAgent>;
//   notes: Array<INoteFile>;
//   folder_name: string;
//   user_id: string;
//   _id: string;
//   folder_type: FolderType;
//   chat_rooms: Array<IChatroomSchema>;
// } & { folderType?: FolderType };

export interface IProjectRequestPayload {
  project_id: string;
  project_name: string;
  page: number;
  per_page: number;
}

// export interface IFolderResponsePayload {
//   success: boolean;
//   data: IFolder[];
//   metadata: z.infer<typeof ResponseMetaPaginationSchema>;
// }

export interface IAddProjectRequestPayload {
  project_name: string;
}

// export interface IAddFolderResponsePayload {
//   success: boolean;
// }

export interface IUpdateFolderRequestPayload {
  folder_id: string;
  folder_name?: string;
  method?: 'add' | 'remove' | 'move';
  file_ids?: Array<string>;
  agents_id?: Array<string>;
  note_ids?: Array<string>;
  chat_room_ids?: Array<string>;
  new_folder_id?: string;
  folder_type?: 'chat_room' | 'file' | 'notes' | 'agent';
}

export interface IUpdateFolderResponsePayload {
  success: boolean;
}

export interface IDeleteFolderRequestPayload {
  folder_id: string;
}

export interface IDeleteFolderResponsePayload {
  success: boolean;
}
