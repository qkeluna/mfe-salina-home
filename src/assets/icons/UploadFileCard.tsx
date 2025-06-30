import { cn } from '@/lib/utils';

const LeftCard = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
}) => {
  return (
    <svg
      className="translate-x-[2.8rem]"
      width="66"
      height="70"
      viewBox="0 0 66 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.73622 15.6732L37.5725 2.90043C40.7168 1.59823 44.3217 3.09203 45.6241 6.23624L62.2125 46.2843C63.5149 49.4285 62.0221 53.0338 58.878 54.3363L28.0417 67.1091C24.8974 68.4116 21.2916 66.918 19.9892 63.7737L3.40079 23.7257C2.09837 20.5814 3.59191 16.9757 6.73622 15.6732Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M6.73622 15.6732L37.5725 2.90043C40.7168 1.59823 44.3217 3.09203 45.6241 6.23624L62.2125 46.2843C63.5149 49.4285 62.0221 53.0338 58.878 54.3363L28.0417 67.1091C24.8974 68.4116 21.2916 66.918 19.9892 63.7737L3.40079 23.7257C2.09837 20.5814 3.59191 16.9757 6.73622 15.6732Z"
        stroke={cardBorderColor}
        strokeWidth="0.830939"
      />
    </svg>
  );
};

const RightCard = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
}) => {
  return (
    <svg
      className="translate-x-[-2.8rem]"
      width="66"
      height="70"
      viewBox="0 0 66 70"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M28.0416 2.90079L58.8779 15.6736C62.022 16.9761 63.5148 20.5815 62.2124 23.7257L45.624 63.7737C44.3216 66.9179 40.7167 68.4117 37.5724 67.1095L6.73616 54.3367C3.59184 53.0343 2.09831 49.4286 3.40072 46.2842L19.9892 6.23622C21.2916 3.09191 24.8973 1.59837 28.0416 2.90079Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M28.0416 2.90079L58.8779 15.6736C62.022 16.9761 63.5148 20.5815 62.2124 23.7257L45.624 63.7737C44.3216 66.9179 40.7167 68.4117 37.5724 67.1095L6.73616 54.3367C3.59184 53.0343 2.09831 49.4286 3.40072 46.2842L19.9892 6.23622C21.2916 3.09191 24.8973 1.59837 28.0416 2.90079Z"
        stroke={cardBorderColor}
        strokeWidth="0.830939"
      />
    </svg>
  );
};

const CardWithArrow = ({
  cardBackgroundColor = '#FFFFFF',
  cardBorderColor = '#EDEDED',
  arrowColor = '#333333',
}: {
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  arrowColor?: string;
}) => {
  return (
    <svg
      width="57"
      className="z-10 translate-y-[1px]"
      height="68"
      viewBox="0 0 57 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M8.5 0.504883H48.5C52.6421 0.504883 56 3.86275 56 8.00488V60.0049C56 64.147 52.6421 67.5049 48.5 67.5049H8.5C4.35786 67.5049 1 64.147 1 60.0049V8.00488C1 3.86275 4.35786 0.504883 8.5 0.504883Z"
        fill={cardBackgroundColor}
      />
      <path
        d="M8.5 0.504883H48.5C52.6421 0.504883 56 3.86275 56 8.00488V60.0049C56 64.147 52.6421 67.5049 48.5 67.5049H8.5C4.35786 67.5049 1 64.147 1 60.0049V8.00488C1 3.86275 4.35786 0.504883 8.5 0.504883Z"
        stroke={cardBorderColor}
      />
      <path
        d="M28.4998 44.0039C34.0226 44.0039 38.4998 39.5268 38.4998 34.0039C38.4998 28.4811 34.0226 24.0039 28.4998 24.0039C22.9769 24.0039 18.4998 28.4811 18.4998 34.0039C18.4998 39.5268 22.9769 44.0039 28.4998 44.0039Z"
        stroke={arrowColor}
        strokeWidth="1.5"
      />
      <path
        d="M28.4998 30.0039V38.0039M28.4998 30.0039C27.7996 30.0039 26.4913 31.9982 25.9998 32.5039M28.4998 30.0039C29.2 30.0039 30.5083 31.9982 30.9998 32.5039"
        stroke={arrowColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const UploadFileCard = ({
  parentClassName,
  cardBackgroundColor,
  cardBorderColor,
  arrowColor,
}: {
  parentClassName?: string;
  cardBackgroundColor?: string;
  cardBorderColor?: string;
  arrowColor?: string;
}) => {
  return (
    <div className={cn('flex gap-0', parentClassName)}>
      <LeftCard
        cardBorderColor={cardBorderColor}
        cardBackgroundColor={cardBackgroundColor}
      />
      <CardWithArrow
        cardBackgroundColor={cardBackgroundColor}
        cardBorderColor={cardBorderColor}
        arrowColor={arrowColor}
      />
      <RightCard
        cardBorderColor={cardBorderColor}
        cardBackgroundColor={cardBackgroundColor}
      />
    </div>
  );
};

export default UploadFileCard;
