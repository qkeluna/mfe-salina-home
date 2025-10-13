import {
  Dailymotion,
  Facebook,
  MixCloud,
  SoundCloud,
  Twitch,
  Vimeo,
  Wistia,
  YouTube,
  Video,
  Tunein,
  BBC,
  Spreaker,
  // FileAudio,
  File,
  Audio3,
} from '@/assets/icons';

export const videoType: any = {
  dailymotion: (
    <Dailymotion className="-mt-3 aspect-square w-full fill-slate-800" />
  ),
  facebook: <Facebook className="-mt-2 aspect-square w-full fill-[#4064AD]" />,
  mixcloud: <MixCloud className="-mt-2 aspect-square w-full fill-[#000]" />,
  soundcloud: (
    <SoundCloud className="-mt-2 aspect-square w-full fill-[#FF5602]" />
  ),
  twitch: <Twitch className="-mt-2 aspect-square w-full fill-[#A96FFF]" />,
  vimeo: <Vimeo className="-mt-2 aspect-square w-full fill-[#15D5FF]" />,
  wistia: <Wistia className="-mt-2 aspect-square w-full fill-[#1D64EF]" />,
  youtube: (
    <YouTube className="-mt-2 aspect-square w-full fill-[#FF0000] p-0" />
  ),
  music: <YouTube className="-mt-2 aspect-square w-full fill-[#FF0000]" />,
  audio: <Audio3 className="w-full" />,
  // audio: <Audio3 className="w-full mr-2 aspect-auto text-[#9747FF]" />,
  video: <Video className="-mt-2 aspect-square w-full text-[#DD2025]" />,
  tunein: <Tunein className="-mt-2 aspect-square w-full fill-slate-800" />,
  bbc: <BBC className="-mt-2 aspect-square w-full fill-slate-800" />,
  spreaker: <Spreaker className="-mt-2 aspect-square w-full fill-yellow-400" />,
  file: <File width={40} height={40} className="text-[#3090FB]" />,
};
