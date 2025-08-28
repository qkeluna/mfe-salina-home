/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
import { Button } from '@/components/ui';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { useUploadVideoFileService } from '@/dataServices/salina';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { vadLang } from '@/lib/lang/vadLang';
import { cn } from '@/lib/utils';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import VideoUploadPlayer from './VideoUploadPlayer';

interface LanguageConfigurationModalProps {
  process_id: string;
  fileType: string;
  fileSize: number;
  currentProjectId: string;
}

const LanguageConfigurationModal = ({
  process_id,
  fileType,
  fileSize,
  currentProjectId,
}: LanguageConfigurationModalProps) => {
  const { videoDetails } = transcribeStore(['videoDetails']);
  const { pushToVAD, getVADProgress } = useUploadVideoFileService();
  const { mutateAsync: pushToVADMutation, isLoading: isLoadingPushToVAD } =
    useMutation(pushToVAD);

  const [isMultilingual, setIsMultilingual] = useState(false);
  const [isDonePushToVAD, setIsDonePushToVAD] = useState(false);
  const [isLoadingVADProgress, setIsLoadingVADProgress] = useState(false);
  const [vadProgress, setVadProgress] = useState(0);
  const [vadRetryCount, setVadRetryCount] = useState(0);

  const {
    data: vadProgressData,
    isError: isErrorVADProgress,
    error: vadProgressError,
  } = getVADProgress({
    process_id,
    refetch: isDonePushToVAD && vadRetryCount < 5,
  });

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

    try {
      const response = await pushToVADMutation({
        process_id,
        url: videoDetails?.file_url?.converted,
        is_multilingual: isMultilingual,
      });

      if (response.success) {
        setIsDonePushToVAD(true);
        setIsLoadingVADProgress(true);
        setVadRetryCount(0);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });

      setIsDonePushToVAD(false);
    }
  };

  useEffect(() => {
    if (vadProgressData?.data?.progress_percentage === 100) {
      setIsDonePushToVAD(false);
      setIsLoadingVADProgress(false);
      setVadRetryCount(0);

      window.location.href = `${window.location.origin}/transcriptions/transcription?processId=${process_id}&tmpFileId=${123}&fileType=${fileType}&fileSize=${fileSize}${currentProjectId ? `&projectId=${currentProjectId}` : ''}`;
    } else {
      const newProgress = vadProgressData?.data?.progress_percentage || 0;

      if (newProgress > vadProgress && newProgress <= 100) {
        setVadProgress(Number(newProgress.toFixed(0)));
        setVadRetryCount(0);
      }
    }
  }, [vadProgressData, vadProgress]);

  // Handle retry count increment when there's an error
  useEffect(() => {
    if (isErrorVADProgress && isDonePushToVAD && vadRetryCount < 5) {
      setVadRetryCount((prev) => prev + 1);
    }
  }, [isErrorVADProgress, isDonePushToVAD, vadRetryCount]);

  // Handle retry limit reached
  useEffect(() => {
    if (vadRetryCount >= 5 && isDonePushToVAD) {
      setIsDonePushToVAD(false);
      setIsLoadingVADProgress(false);

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description:
          'Failed to get VAD progress after 5 attempts. Please try again.',
        duration: 5000,
      });
    }
  }, [vadRetryCount, isDonePushToVAD]);

  return (
    <div className="p-6 flex flex-col items-center justify-center gap-6 text-text-paragraph">
      <h2 className="font-semibold text-2xl">Language Configuration</h2>

      <div className="h-[282px] w-full">
        <VideoUploadPlayer key={videoDetails?._id} />
      </div>

      {/* Language Dropdown */}
      <div className="flex w-full flex-col justify-start gap-3 text-placeholder-dark">
        <div className="flex w-full justify-between items-start">
          <h3 className="font-semibold text-lg">
            {isMultilingual ? vadLang.multi.title : vadLang.single.title}
          </h3>

          <Switch
            className={cn(
              'mt-1 w-11 h-[22px] data-[state=unchecked]:bg-[#333333] p-[3px]',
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

      {(isErrorVADProgress || vadProgressError || vadRetryCount >= 5) && (
        <p className="text-sm text-accent-main">
          {vadRetryCount >= 5
            ? 'Failed to get VAD progress. Please try again.'
            : vadProgressError?.response?.data?.data?.message ||
              errorLang.tryAgain}
        </p>
      )}

      <Button
        className="w-full capitalize disabled:opacity-85"
        variant="default"
        disabled={
          (isErrorVADProgress && vadRetryCount >= 5) ||
          !!vadProgressError ||
          isLoadingPushToVAD ||
          isLoadingVADProgress
        }
        onClick={() => {
          handlePushToVAD();
        }}
        loading={isLoadingVADProgress && vadProgress < 100}
      >
        {isLoadingVADProgress &&
        vadProgress < 100 &&
        vadProgressData?.data?.message
          ? `${vadProgress}% - ${vadProgressData?.data?.message}...`
          : 'Transcribe'}
      </Button>
    </div>
  );
};

export default LanguageConfigurationModal;
