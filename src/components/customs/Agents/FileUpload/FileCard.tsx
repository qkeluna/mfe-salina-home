import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { getFileTypeIconForAttachment } from '@/lib/helpers/getFileTypeIcon';
import { bytesToMB } from '@/lib/helpers/numberFormat';
import { IFileDetails } from '@/lib/typings/IAgentChatThread';
import { Dot } from 'lucide-react';

interface IFileCardProps {
  file: IFileDetails;
}

const FileCard = ({ file }: IFileCardProps) => {
  return (
    <div className="flex w-full items-center gap-2 rounded-md border border-stroke-card bg-input-and-foreground-main p-2">
      <div className="size-6">
        {getFileTypeIconForAttachment(file.file_type)}
      </div>
      <div className="w-full">
        <p className="line-clamp-1 break-all text-sm font-semibold">
          {file.file_name}
        </p>
        <p className="flex items-center text-xs lowercase">
          <span>{convertMimeToExtension(file.file_type)}</span>
          <Dot />
          <span>{bytesToMB(file.file_size)} mb</span>
        </p>
      </div>
    </div>
  );
};

export default FileCard;
