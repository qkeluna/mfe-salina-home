export interface IContextClearRequestPayload {
  _id: string;
  chat_thread_id?: string;
  chat_room_id?: string;
  is_context_cleared: boolean;
  platform?: string;
}

export interface IContextClearResponsePayload {
  success: boolean;
}
