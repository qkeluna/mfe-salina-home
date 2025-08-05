import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const PopularAgentCardSkeleton = () => {
  return (
    <SkeletonThemeProvider>
      <div className="border-stroke-card bg-card-main rounded-md p-4 cursor-pointer flex flex-col gap-4 border">
        {/* Avatar */}
        <div className="flex justify-between items-center">
          <Skeleton circle width={40} height={40} />
          <Skeleton circle width={24} height={24} />
        </div>

        {/* Title and description */}
        <div className="flex flex-col gap-1">
          <Skeleton height={16} width="50%" />
          <Skeleton height={20} width="100%" />
        </div>

        {/* Stats and Badge */}
        <div className="flex justify-between items-center">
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
