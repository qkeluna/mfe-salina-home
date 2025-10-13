/* eslint-disable react/no-array-index-key */
import Skeleton from 'react-loading-skeleton';
import SkeletonThemeProvider from './SkeletonThemeProvider';

const AgentModuleSkeleton = () => {
  return (
    <SkeletonThemeProvider>
      <div className="relative flex w-full cursor-pointer flex-col items-start justify-start gap-3">
        {/* Avatar, Name, and Badge */}
        <div className="flex w-full items-center justify-between gap-4">
          <Skeleton circle width={48} height={48} />
          <div className="flex w-full flex-col">
            <Skeleton height={20} width="50%" />
            <Skeleton height={16} width="100%" />
          </div>
          <Skeleton height={20} width={58} />
        </div>

        {/* Description */}
        <div className="flex w-full flex-col gap-6">
          <Skeleton height={16} width="100%" count={2} />
        </div>

        {/* Action Buttons */}
        <div className="flex w-full items-center justify-between">
          <div className="flex gap-2">
            <Skeleton height={32} width={70} />
            <Skeleton height={32} width={70} />
          </div>
          <Skeleton height={25} width={25} circle />
        </div>

        {/* Tabs and Share link */}
        <Skeleton height={36} width={120} />

        <div className="flex w-full flex-col gap-6">
          <Skeleton height={34} width="100%" />
        </div>

        <Skeleton height={24} width={80} />

        <div className="grid w-full gap-4 xl:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={`overview-skeleton-${i}`} height={52} />
          ))}
        </div>
      </div>
    </SkeletonThemeProvider>
  );
};

export default AgentModuleSkeleton;
