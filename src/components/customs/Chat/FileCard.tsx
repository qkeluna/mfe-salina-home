/* eslint-disable no-nested-ternary */
import { Progress } from '@/components/ui/progress';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { FileItem } from '@/lib/typings/IBebotChatHistory';
// import { FileIcon } from 'lucide-react';
import { DateTime } from 'luxon';

import { File } from '@/assets/icons';
// import { videoFiles } from '@/lib/static/myFiles/fileType';
import { videoType } from '@/lib/static/videoType';
import { cn } from '@/lib/utils';
// import { useFileStore } from '@/zustand/stores/fileStore';

interface Props {
  file: FileItem;
  fileStatus?: string;
  fileProgress?: number;
  refetch?: boolean;
  fileProgressMessage?: string;
  // inTranscriptChat?: boolean;
}

const FileCard = ({
  file,
  fileStatus,
  fileProgress,
  refetch,
  fileProgressMessage,
}: // inTranscriptChat,
Props) => {
  // const { fileList } = useFileStore();

  return (
    <div className="my-2 flex w-full flex-col rounded-md border border-solid border-stroke-main bg-background-main px-4 py-2">
      <div className="flex items-center justify-start">
        <div
          className={cn('w-[2.5rem]', file.file_type === 'audio' && 'w-[2rem]')}
        >
          {videoType[file.file_type || 'video'] || (
            <File width={40} height={40} className="text-[#3090FB]" />
          )}
        </div>
        {/* <File width={40} height={40} color="#3090FB" /> */}
        <div className="ml-2 flex flex-col items-start justify-start text-xs text-text-paragraph">
          <span className="w-full font-bold">
            {ellipseText(file.file_name || file.title || '', 40)}
          </span>

          <span className="text-[.65rem]">
            {file.file_type && convertMimeToExtension(file.file_type) && (
              <span className="font-medium uppercase">{file.file_type}</span>
            )}
            {/* {(file.file_type && convertMimeToExtension(file.file_type)) || (
              <span
                className={cn(
                  'uppercar',
                  !videoFiles.includes(file.file_type) && 'upppercase',
                )}
              >
                {file.file_type}
              </span>
            )} */}
            {file.publisher && `• ${file.publisher}`}{' '}
            {file.file_size && `• ${bytesToMB(file.file_size)}MB`}
            {file.date_published &&
              DateTime.fromFormat(
                file.date_published,
                'yyyy-MM-dd HH:mm:ss',
              ).toFormat('MMMM dd, yyyy')}
          </span>
        </div>
      </div>
      <div
        className={cn(
          'mt-2 flex items-center justify-between text-xs',
          (!refetch || fileProgressMessage !== '') && 'hidden',
        )}
      >
        {file && fileProgress !== 100 && (
          <div className="flex w-full items-end gap-4">
            <div className="flex w-full flex-col gap-1">
              <span className="w-full break-words font-bold">{fileStatus}</span>

              <div className="flex items-center gap-2">
                <Progress
                  value={fileProgress}
                  className="relative h-2 w-full"
                  indicatorColor={
                    fileProgress === 100
                      ? 'bg-[#32D291]'
                      : fileProgress && fileProgress <= 40
                        ? 'bg-[#FBCC42]'
                        : fileProgress &&
                            fileProgress <= 99 &&
                            fileProgress > 40
                          ? 'bg-[#3090FB]'
                          : 'bg-[#27286D]'
                  }
                />
                <span className="font-bold">{fileProgress}%</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* {fileProgressMessage !== '' && (
        <span className="mt-1 text-xs text-red-500">{fileProgressMessage}</span>
      )} */}
    </div>
  );
};

export default FileCard;
