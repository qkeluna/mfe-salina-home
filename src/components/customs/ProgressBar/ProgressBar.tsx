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

  console.log({ progressDivNumber });

  const bar = useRef<HTMLDivElement>(null);
  gsap.registerPlugin(CSSPlugin);

  // useEffect(() => {
  //   const timeline = gsap.timeline();
  //   timeline.to(bar.current, {
  //     width: `${progress}%`,
  //     duration: 4,
  //     ease: 'power1.inOut',
  //   });
  // }, [progress]);

  // const a = () => {
  //   if (progressBar > 90) return 1000;

  //   return 10;
  // };

  useEffect(() => {
    // if (progressBar < 1) return;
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

    // const timeline = gsap.timeline();
    // timeline.to(bar.current, {
    //   width: `${progress}%`,
    //   duration: 0.8,
    //   ease: 'power1.inOut',
    // });

    return () => {
      clearInterval(countInterval);
    };
  }, [progressBar, progress]);

  return (
    <div className="flex items-center w-full gap-2">
      <div
        data-progress={progressDivNumber}
        className={cn(
          `flex-auto w-full h-2 border border-[#32D291] rounded-lg bg-gray-500`,
          className,
        )}
      >
        <div
          ref={bar}
          className={cn(
            `bg-[#32D291] duration-1000 transition-all ease-out h-full w-0 rounded-full`,
            innerClassName,
          )}
          style={{ width: `${progressDivNumber}%` }}
        />
      </div>
      {hasStatus && (
        <p
          className={cn(
            'flex items-center justify-end bg-red-500/0 transition-all duration-1000 ease-in tabular-nums', // w-[2.5rem]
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
