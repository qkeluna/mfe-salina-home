import CircledClose from '@/assets/icons/CircledClose';
import { Progress } from '@/components/ui/progress';
import { IVid } from '@/lib/typings/ILinkUpload';
import { cn } from '@/lib/utils';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';

interface Props {
  vidInfo: IVid;
  remove: (id: number) => void;
  isLoading?: boolean;
  isUploadingFile?: boolean;
  progress?: number;
  isModal?: boolean;
  isResumable?: boolean;
  transcodeProgress?: number;
}

const SelectedVideo = ({
  vidInfo,
  remove,
  isLoading,
  isUploadingFile,
  progress,
  isModal,
  isResumable,
  transcodeProgress,
}: Props) => {
  return (
    <div className="w-full rounded-md mb-2 py-2 px-4 border border-stroke-card  relative bg-background-main text-text-paragraph">
      <Flex variant="betweenCentered" className="gap-2">
        <div className="w-11/12">
          <a
            href={vidInfo.blobLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('group', !vidInfo.blobLink && 'pointer-events-none')}
          >
            <BodyText
              level={4}
              className="font-bold truncate w-full group-hover:underline"
            >
              {/* {ellipseText(vidInfo.title, 35)} */}
              {vidInfo.title}
            </BodyText>
          </a>
          <BodyText level={5}>{vidInfo.duration}</BodyText>
        </div>
        <CircledClose
          className={cn(
            'w-4 cursor-pointer hover:fill-red-400 duration-300 transition-colors fill-text-paragraph',
            (isLoading || isUploadingFile) && 'pointer-events-none opacity-50',
          )}
          onClick={() => remove(vidInfo.id)}
        />
      </Flex>
      {isResumable && (
        <div className="w-full flex flex-col mt-[10px]">
          <span className="text-[12px]">Transcoding</span>
          <div className="flex items-center justify-between gap-2 text-text-paragraph">
            <Progress
              value={transcodeProgress || 0}
              color="pink"
              indicatorColor="black"
            />
            <span className="w-full max-w-[43px] text-right">
              {transcodeProgress || 0}%
            </span>
          </div>
        </div>
      )}
      {isModal && (
        <div className="w-full flex flex-col">
          <span className="text-[12px]">Uploading</span>
          <div className="flex items-center justify-between gap-2 text-text-paragraph">
            <Progress
              value={progress || 0}
              color="pink"
              indicatorColor="black"
            />
            <span className="w-full max-w-[43px] text-right">
              {progress || 0}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectedVideo;
