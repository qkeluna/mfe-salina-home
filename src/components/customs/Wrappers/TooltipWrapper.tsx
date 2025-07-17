import { PropsWithChildren } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  TooltipContentProps,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type Props = {
  content: string;
  contentClassname?: string;
  side?: 'left' | 'right' | 'top' | 'bottom';
  hidden?: boolean;
  tooltipContentProps?: TooltipContentProps;
} & PropsWithChildren;

const TooltipWrapper = ({
  content,
  children,
  contentClassname,
  side,
  hidden,
  tooltipContentProps,
}: Props) => {
  return (
    <TooltipProvider delayDuration={1}>
      <Tooltip>
        <TooltipTrigger className={cn('', hidden && 'hidden')} asChild>
          {children}
        </TooltipTrigger>
        <TooltipContent side={side} {...tooltipContentProps}>
          <p className={cn('', contentClassname)}>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default TooltipWrapper;
