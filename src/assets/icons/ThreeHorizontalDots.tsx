import { cn } from '@/lib/utils';

type ThreeHorizontalDotsProps = {
  className?: string;
};

const ThreeHorizontalDots = ({ className }: ThreeHorizontalDotsProps) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      stroke="currentColor"
      fill="currentColor"
      strokeWidth="0"
      viewBox="0 0 20 20"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0zm6 0a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
};

export default ThreeHorizontalDots;
