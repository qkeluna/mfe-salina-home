import { cn } from '@/lib/utils';
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from '../customs/Skeletons/SkeletonThemeProvider';

type Props = {
  height?: number | string;
  width?: number | string;
} & React.HTMLAttributes<HTMLDivElement>;

const SkeletonComponent = ({ className, height, width, ...props }: Props) => {
  return (
    <SkeletonThemeProvider>
      <Skeleton
        className={cn('', className)}
        height={height}
        width={width}
        {...props}
      />
    </SkeletonThemeProvider>
  );
};

export { SkeletonComponent };
