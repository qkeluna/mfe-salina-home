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
        'rounded-[10px] w-[220px] h-full flex flex-col gap-4 bg-home-card cursor-pointer',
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
          'p-4 pt-0 flex flex-col justify-between h-full w-full min-h-[88px]',
          isMobileView && 'pt-4',
        )}
      >
        <span className="text-xs md:text-sm leading-[1.8] font-normal text-left text-text-paragraph">
          {text}
        </span>
        <div className="flex justify-end w-full">
          <Button
            id={`next-button-homecard-${id}`}
            variant="ghost"
            className="rounded-full h-6 w-6 p-0 flex items-center justify-center bg-white hover:bg-white/80"
          >
            <CaretRightIcon height={15} width={15} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default HomeCard;
