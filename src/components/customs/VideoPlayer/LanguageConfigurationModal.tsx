/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { useUploadVideoFileService } from '@/dataServices/salina';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { vadLang } from '@/lib/lang/vadLang';
import { UploadedFileProps } from '@/lib/typings/IUpload';
import { cn } from '@/lib/utils';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import VideoUploadPlayer from './VideoUploadPlayer';

interface LanguageConfigurationModalProps {
  process_id: string;
  fileType: string;
  fileSize: number;
  currentProjectId: string;
  file?: UploadedFileProps;
}

const LanguageConfigurationModal = ({
  process_id,
  fileType,
  fileSize,
  currentProjectId,
  file,
}: LanguageConfigurationModalProps) => {
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { addOperation, removeOperation } = useCriticalOperationsStore();

  const { pushToVAD, getVADProgress } = useUploadVideoFileService();
  const { mutateAsync: pushToVADMutation, isLoading: isLoadingPushToVAD } =
    useMutation(pushToVAD);

  const [isMultilingual, setIsMultilingual] = useState(false);
  const [isLoadingVADProgress, setIsLoadingVADProgress] = useState(false);
  const [vadProgress, setVadProgress] = useState(0);
  const [maxRetriesReached, setMaxRetriesReached] = useState(false);

  const [queryEnabled, setQueryEnabled] = useState(false);
  const errorCountRef = useRef(0);
  const lastErrorTimestampRef = useRef(0);

  const { data: vadProgressData, isError: isErrorVADProgress } = getVADProgress(
    {
      process_id,
      refetch: queryEnabled,
      retry: false,
    },
  );

  const serializableFile = file
    ? {
        type: file.type,
        duration: file.duration,
        title: file.title,
        to_be_summarized: file.to_be_summarized,
        id: file.id,
        done: file.done,
        processId: file.processId,
        fileId: file.fileId,
        chatroomId: file.chatroomId,
        currentStatus: file.currentStatus,
        project_id: file.project_id,
        ...(file.type === 'video' &&
          'blobLink' in file &&
          file.file && {
            fileName: file.file.name,
            fileSize: file.file.size,
            fileType: file.file.type,
            lastModified: file.file.lastModified,
            blobLink: file.blobLink,
          }),
      }
    : null;

  const handlePushToVAD = async () => {
    if (!videoDetails?.file_url?.converted) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: 'Failed to load video url. Please try again.',
        duration: 3000,
      });
      return;
    }

    const operationId = `vad-${process_id}`;
    addOperation({
      id: operationId,
      type: 'vad_progress',
      description: 'VAD analysis in progress',
      startedAt: Date.now(),
      processId: process_id,
      abortHandler: async () => {
        setQueryEnabled(false);
        setIsLoadingVADProgress(false);
      },
    });

    try {
      // Reset ALL state when starting new process
      setMaxRetriesReached(false);
      errorCountRef.current = 0;
      lastErrorTimestampRef.current = 0;
      setQueryEnabled(false); // Disable first

      const response = await pushToVADMutation({
        process_id,
        url: videoDetails?.file_url?.converted,
        is_multilingual: isMultilingual,
      });

      if (response.success) {
        setIsLoadingVADProgress(true);

        setTimeout(() => {
          setQueryEnabled(true);
        }, 3000);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });

      setIsLoadingVADProgress(false);
      setQueryEnabled(false);
      removeOperation(operationId);
    }
  };

  // Handle successful progress updates
  useEffect(() => {
    if (vadProgressData?.data?.progress_percentage === 100) {
      removeOperation(`vad-${process_id}`);
      setVadProgress(100);

      sessionStorage.setItem('file', JSON.stringify(serializableFile));

      setTimeout(() => {
        window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${process_id}&tmpFileId=${123}&fileType=${fileType}&fileSize=${fileSize}${currentProjectId ? `&projectId=${currentProjectId}` : ''}`;
      }, 1000);
    } else if (vadProgressData?.data?.progress_percentage) {
      const newProgress = vadProgressData.data.progress_percentage;
      if (newProgress > vadProgress && newProgress <= 100) {
        setVadProgress(Number(newProgress.toFixed(0)));
        errorCountRef.current = 0;
        lastErrorTimestampRef.current = 0;
      }
    }
  }, [
    vadProgressData,
    vadProgress,
    process_id,
    fileType,
    fileSize,
    currentProjectId,
  ]);

  // Handle error counting and retry logic with timestamp-based deduplication
  useEffect(() => {
    if (isErrorVADProgress && queryEnabled && !maxRetriesReached) {
      const currentTimestamp = Date.now();

      if (currentTimestamp - lastErrorTimestampRef.current > 2000) {
        lastErrorTimestampRef.current = currentTimestamp;
        errorCountRef.current += 1;

        if (errorCountRef.current >= 5) {
          setQueryEnabled(false);
          setMaxRetriesReached(true);
          setIsLoadingVADProgress(false);

          toast({
            variant: 'destructive',
            title: toastLang.error,
            description:
              'Failed to get VAD progress after 5 attempts. Please try again.',
            duration: 5000,
          });
        }
      }
    }
  }, [isErrorVADProgress, queryEnabled, maxRetriesReached]);

  // Reset error state when query becomes successful
  useEffect(() => {
    if (!isErrorVADProgress && vadProgressData && queryEnabled) {
      errorCountRef.current = 0;
      lastErrorTimestampRef.current = 0;
    }
  }, [isErrorVADProgress, vadProgressData, queryEnabled]);

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-6 text-text-paragraph">
      <h2 className="text-2xl font-semibold">Language Configuration</h2>

      <div className="h-[282px] w-full">
        <VideoUploadPlayer key={videoDetails?._id} />
      </div>

      {/* Language Dropdown */}
      <div className="flex w-full flex-col justify-start gap-3 text-placeholder-dark">
        <div className="flex w-full items-start justify-between">
          <h3 className="text-lg font-semibold">
            {isMultilingual ? vadLang.multi.title : vadLang.single.title}
          </h3>

          <Switch
            className={cn(
              '!data-[state=unchecked]:bg-icon-switch mt-1 h-[22px] w-11 p-[3px]',
              isMultilingual && 'data-[state=checked]:bg-accent-main',
            )}
            disabled={isLoadingPushToVAD || isLoadingVADProgress}
            checked={isMultilingual}
            onCheckedChange={(value) => {
              setIsMultilingual(value);
            }}
            thumb={cn(
              'bg-white size-4 data-[state=checked]:translate-x-[-1px]',
              isMultilingual && 'data-[state=checked]:translate-x-[18px]',
            )}
          />
        </div>

        <p className="text-sm">
          {isMultilingual
            ? vadLang.multi.description
            : vadLang.single.description}
        </p>
      </div>

      {maxRetriesReached && (
        <p className="text-xs text-accent-main">
          Failed to get VAD progress after 5 attempts. Please try again.
        </p>
      )}

      <Button
        className="w-full capitalize disabled:opacity-85"
        variant="default"
        disabled={
          isLoadingPushToVAD || (isLoadingVADProgress && !maxRetriesReached)
        }
        onClick={() => {
          handlePushToVAD();
        }}
        loading={isLoadingVADProgress && !maxRetriesReached}
      >
        {isLoadingVADProgress &&
        !maxRetriesReached &&
        vadProgress <= 100 &&
        vadProgressData?.data?.message
          ? `${vadProgress}% - ${vadProgressData?.data?.message}...`
          : 'Transcribe'}
      </Button>
    </div>
  );
};

export default LanguageConfigurationModal;
