/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Button } from '@/components/ui';
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { CaretRightIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface Props {
  img: string;
  text: string;
  action?: () => void;
  id?: string;
}

const HomeCard = ({ img, text, action, id }: Props) => {
  const [isImageLoaded, setImageLoaded] = useState(false);

  const isMobileView = useMediaQuery('(max-width: 540px)');

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  return (
    <motion.div
      whileHover={{ scale: 1.08 }}
      className={cn(
        'flex h-full w-[220px] cursor-pointer flex-col gap-4 rounded-[10px] bg-home-card',
        isMobileView && 'w-full flex-row gap-2',
      )}
      onClick={action}
      id={id}
      data-testid={id}
    >
      <motion.img
        className={`${isMobileView ? 'rounded-s-[10px]' : 'rounded-t-[10px]'}`}
        initial={{
          height: '0px',
          width: '220px',
          backgroundColor: '#EBEAE9',
        }}
        animate={{
          height: '120px',
          opacity: isImageLoaded ? 1 : [1, 0.4, 1],
        }}
        transition={{
          height: { duration: 0.3, ease: 'easeInOut' },
          opacity: {
            duration: 1.5,
            repeat: 1,
          },
        }}
        width="100%"
        src={img}
        alt="image"
        onLoad={handleImageLoad}
      />
      <div
        className={cn(
          'flex h-full min-h-[88px] w-full flex-col justify-between p-4 pt-0',
          isMobileView && 'pt-4',
        )}
      >
        <span className="text-left text-xs font-normal leading-[1.8] text-text-paragraph md:text-sm">
          {text}
        </span>
        <div className="flex w-full justify-end">
          <Button
            id={`next-button-homecard-${id}`}
            variant="ghost"
            className="flex h-6 w-6 items-center justify-center rounded-full bg-white p-0 hover:bg-white/80"
          >
            <CaretRightIcon height={15} width={15} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default HomeCard;
