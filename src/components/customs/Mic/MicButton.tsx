/* eslint-disable jsx-a11y/control-has-associated-label */
/* eslint-disable no-lonely-if */
/* eslint-disable no-else-return */
import { Plus } from '@/assets/icons';
import { Button } from '@/components/ui';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { Icon } from '@iconify/react';
import { useEffect } from 'react';
import { AnimatedLoader } from '../AnimatedLoader/AnimatedLoader';
import { TooltipWrapper } from '../Wrappers';
import BlinkingMic from './BlinkingMic';

type MicButtonProps = {
  id: string;
  height: number;
  width: number;
  isDisabled: boolean | undefined;
  loaderClassName?: string;
  stopClassName?: string;
  playClassName?: string;
  setIsMicActive?: (isActive: boolean) => void;
  voiceTextResponse?: (text: string) => void;
  onMediaRecorderChange?: (mediaRecorder: MediaRecorder | null) => void;
};

const MicButton = ({
  id,
  height,
  width,
  isDisabled,
  loaderClassName,
  stopClassName,
  playClassName,
  setIsMicActive,
  voiceTextResponse,
  onMediaRecorderChange,
}: MicButtonProps) => {
  const {
    isAudioRecording,
    isSTTLoading,
    mediaRecorder,
    handleRecord,
    handleStopRecord,
    handleCancelRecord,
  } = useAudioRecorder({
    onTranscriptionComplete: (text) => {
      if (voiceTextResponse) {
        voiceTextResponse(text);
      }
    },
  });

  const { theme } = useTheme();

  // Notify parent component about mediaRecorder changes
  useEffect(() => {
    if (onMediaRecorderChange) {
      onMediaRecorderChange(mediaRecorder);
    }
  }, [mediaRecorder, onMediaRecorderChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCancelRecord();
        setIsMicActive?.(false);
      } else if (e.key === 'm' || e.key === 'M') {
        handleRecord();
        setIsMicActive?.(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleCancelRecord, setIsMicActive]);

  if (isSTTLoading) {
    return (
      <div
        id={id}
        className={cn(
          'pointer-events-none border-0 p-1 md:p-2 rounded-full transition duration-200',
          loaderClassName,
        )}
      >
        <AnimatedLoader
          className="!me-0 flex-shrink-0 text-text-paragraph"
          height={20}
          width={20}
        />
      </div>
    );
  } else {
    if (isAudioRecording) {
      return (
        <div className="flex gap-1">
          <TooltipWrapper content="Cancel" side="bottom">
            <Button
              id="cancel-record"
              variant="ghost"
              size="sm"
              className="rounded-lg px-[6px] hover:bg-hover-button-chat focus-visible:ring-0 focus-visible:ring-transparent focus-visible:outline-none focus:ring-0 focus:outline-none"
              icon={
                <Plus className="text-text-paragraph size-[18px] rotate-45" />
              }
              onClick={() => {
                handleCancelRecord();
                setIsMicActive?.(false);
              }}
            />
          </TooltipWrapper>

          <TooltipWrapper content="Stop Recording" side="bottom">
            <div>
              <BlinkingMic
                id={id}
                className={cn(
                  'bg-accent-main hover:bg-accent-main/80 border-0 p-1 md:p-2 rounded-full transition duration-200',
                  stopClassName,
                )}
                height={height}
                width={width}
                onClick={() => {
                  handleStopRecord();
                  setIsMicActive?.(false);
                }}
              />
            </div>
          </TooltipWrapper>
        </div>
      );
    } else {
      return (
        <Button
          id={id}
          className={cn(
            'px-2 hover:bg-hover-button-chat transition duration-200',
            playClassName,
          )}
          variant="ghost"
          onClick={() => {
            handleRecord();
            setIsMicActive?.(true);
          }}
          disabled={isDisabled}
        >
          <Icon
            icon="material-symbols:mic"
            className={cn(
              'text-placeholder-dark',
              theme !== 'light' && 'text-[#FFFFFF]',
            )}
            height={height}
            width={width}
          />
        </Button>
      );
    }
  }
};

export default MicButton;
