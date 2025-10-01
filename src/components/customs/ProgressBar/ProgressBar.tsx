/* eslint-disable consistent-return */
import { gsap } from 'gsap/all';
import { CSSPlugin } from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  innerClassName?: string;
  progress: string;
  hasStatus?: boolean;
  statusClassname?: string;
}

const ProgressBar = ({
  className,
  innerClassName,
  progress = '0',
  hasStatus = false,
  statusClassname,
}: Props) => {
  const [progressBar, setProgressBar] = useState(
    Math.min(Math.max(Number(progress), 0), 100),
  );

  const progressDivNumber = Math.min(Math.max(Number(progress), 0), 100);

  const bar = useRef<HTMLDivElement>(null);
  gsap.registerPlugin(CSSPlugin);

  useEffect(() => {
    const countInterval = setInterval(() => {
      const currentProgress = Math.min(Math.max(Number(progress), 0), 100);
      if (progressBar === currentProgress) {
        clearInterval(countInterval);
        return;
      }

      setProgressBar((prev) => {
        const newProgress = Math.min(Math.max(prev, 0), 100);
        if (newProgress < currentProgress) {
          return newProgress + 1;
        }
        return newProgress;
      });
    }, 10);

    return () => {
      clearInterval(countInterval);
    };
  }, [progressBar, progress]);

  return (
    <div className="flex w-full items-center gap-2">
      <div
        data-progress={progressDivNumber}
        className={cn(
          `h-2 w-full flex-auto rounded-lg border border-[#32D291] bg-gray-500`,
          className,
        )}
      >
        <div
          ref={bar}
          className={cn(
            `h-full w-0 rounded-full bg-[#32D291] transition-all duration-1000 ease-out`,
            innerClassName,
          )}
          style={{ width: `${progressDivNumber}%` }}
        />
      </div>
      {hasStatus && (
        <p
          className={cn(
            'flex items-center justify-end bg-red-500/0 text-xs tabular-nums transition-all duration-1000 ease-in', // w-[2.5rem]
            statusClassname,
          )}
        >
          {progressBar}%
        </p>
      )}
    </div>
  );
};

export default ProgressBar;
