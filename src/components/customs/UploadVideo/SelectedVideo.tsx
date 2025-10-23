import CircledClose from '@/assets/icons/CircledClose';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IVid } from '@/lib/typings/ILinkUpload';
import { cn } from '@/lib/utils';
import ProgressBar from '../ProgressBar/ProgressBar';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';
// import { progress } from 'framer-motion';

interface Props {
  vidInfo: IVid;
  remove: (id: number) => void;
  isLoading?: boolean;
  isUploadingFile?: boolean;
  progress?: number;
  isModal?: boolean;
  isResumable?: boolean;
  transcodeProgress?: number;
  reset?: () => void;
  activeCard?: 'upload' | 'sample' | null;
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
  reset,
  activeCard,
}: Props) => {
  return (
    <div className="relative mb-2 w-full rounded-md bg-single-file p-4 text-text-paragraph">
      <Flex variant="betweenCentered" className="items-start gap-2">
        <div className="w-11/12">
          <a
            href={vidInfo.blobLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('group', !vidInfo.blobLink && 'pointer-events-none')}
          >
            <BodyText
              level={4}
              className={cn(
                'mb-1 w-full truncate font-semibold group-hover:underline',
                activeCard === 'upload' && 'w-[75%]',
              )}
            >
              {/* {ellipseText(vidInfo.title, 35)} */}
              {vidInfo.title}
            </BodyText>
          </a>
          <BodyText level={5}>
            {vidInfo.duration}{' '}
            {vidInfo.type !== 'file' && `• ${bytesToMB(vidInfo.file.size)}MB`}
          </BodyText>
        </div>
        <CircledClose
          className={cn(
            'w-4 cursor-pointer fill-text-paragraph transition-colors duration-300 hover:scale-110 hover:fill-red-400',
            (isLoading || isUploadingFile) && 'pointer-events-none opacity-50',
          )}
          onClick={() => {
            remove(vidInfo.id);
            if (reset) {
              reset();
            }
          }}
        />
      </Flex>
      {isResumable && (
        <div className="mt-[10px] flex w-full flex-col">
          <span className="text-[12px]">Transcoding</span>
          <div className="flex items-center justify-between gap-2 text-text-paragraph">
            <ProgressBar
              key={vidInfo.id}
              // progress="20"
              progress={transcodeProgress?.toString() || '0'}
              hasStatus
              className="w-full border-none bg-slate-900/20 dark:bg-slate-50/20"
              innerClassName="bg-slate-900 transition-all dark:bg-slate-50"
            />
          </div>
        </div>
      )}
      {isModal && (
        <div className="mt-2 flex w-full flex-col">
          {isResumable && <span className="text-[12px]">Uploading</span>}
          <div className="flex items-center justify-between gap-2 text-text-paragraph">
            <ProgressBar
              // progress="600"
              progress={progress?.toString() || '0'}
              hasStatus
              className="w-full border-none bg-slate-900/20 dark:bg-slate-50/20"
              innerClassName="bg-slate-900 transition-all dark:bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectedVideo;
