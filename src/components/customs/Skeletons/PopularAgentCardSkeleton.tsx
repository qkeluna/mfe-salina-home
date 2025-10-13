import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const PopularAgentCardSkeleton = () => {
  return (
    <SkeletonThemeProvider>
      <div className="flex cursor-pointer flex-col gap-4 rounded-md border border-stroke-card bg-card-main p-4">
        {/* Avatar */}
        <div className="flex items-center justify-between">
          <Skeleton circle width={40} height={40} />
          <Skeleton circle width={24} height={24} />
        </div>

        {/* Title and description */}
        <div className="flex flex-col gap-1">
          <Skeleton height={16} width="50%" />
          <Skeleton height={20} width="100%" />
        </div>

        {/* Stats and Badge */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Skeleton height={16} width={45} />
            <Skeleton height={16} width={45} />
            <Skeleton height={16} width={45} />
          </div>
          <Skeleton height={20} width={58} />
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default PopularAgentCardSkeleton;
