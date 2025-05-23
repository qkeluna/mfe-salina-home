export interface IVideo {
  id: string;
  video_url: string;
  audio_url: string;
  file_name: string;
  source_file_type: string;
  created_at: string;
  video_base64?: string | ArrayBuffer | Blob | null;
  audio_base64?: string | ArrayBuffer | Blob | null;
  thumbnail?: string;
  bebot_room_id?: string;
}

export interface IOnboardingVideo {
  _id: string;
  sample_id: string;
  length_duration: number;
  file_size: number;
  chat_room_id: string;
  file_id: string;
  presigned_urls: {
    raw: string;
    converted: string;
  };
  file_name: string;
}
