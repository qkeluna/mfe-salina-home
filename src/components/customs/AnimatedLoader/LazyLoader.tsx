import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

type Props = {
  parentClassName?: string;
  loaderDivClassName?: string;
};

const LazyLoader = ({ parentClassName, loaderDivClassName }: Props) => {
  return (
    <div
      className={cn(
        'flex w-full flex-col rounded-[7px] bg-transparent',
        parentClassName,
      )}
    >
      <div
        className={cn(
          'flex w-full flex-row gap-[0px] p-[10px]',
          loaderDivClassName,
        )}
      >
        <div className="flex flex-1 flex-col items-start gap-[5px]">
          <motion.div
            animate={{
              height: '55px',
            }}
            transition={{
              delay: 2,
            }}
            className="font-inter flex w-full flex-col gap-[10px] overflow-y-hidden hyphens-auto break-all text-left text-[12px]"
          >
            <motion.div
              initial={{ width: '40%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '50%' }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '70%' }}
              animate={{ width: '20%' }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
            <motion.div
              initial={{ width: '30%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
              className="gradient h-[5px] rounded-[7px]"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LazyLoader;
