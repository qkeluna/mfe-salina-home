/* eslint-disable prefer-destructuring */
import { type ClassValue, clsx } from 'clsx';
import {
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
  differenceInSeconds,
  differenceInYears,
  intervalToDuration,
} from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { DateTime } from 'luxon';
import { twMerge } from 'tailwind-merge';

const date = new Date();

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getDateDistance = (baseDate: Date) => {
  const interval = intervalToDuration({
    start: baseDate,
    end: date,
  });

  if (
    !interval.years &&
    !interval.months &&
    !interval.days &&
    !interval.minutes &&
    (interval.seconds || 0) < 60
  )
    return 'Just now';

  if (!interval.years && !interval.months && !interval.days) {
    return `${interval.minutes} minutes ago.`;
  }

  if (!interval.years && !interval.months) {
    return `${interval.days} days ago.`;
  }

  if (!interval.years) {
    return `${interval.months} months ago.`;
  }

  return `${interval.years} years ago.`;
};

export const getDateDistanceV1 = (
  baseDate: string,
  plus?: { h?: number; s?: number },
  firstLetterOnly?: boolean,
  hasAgoWords?: boolean,
) => {
  const relativeDateUpdated = DateTime.fromFormat(
    baseDate,
    'yyyy-MM-dd HH:mm:ss',
  )
    .plus({ hour: plus?.h, seconds: plus?.s })
    .toRelative();

  if (firstLetterOnly) {
    let timeAgo: string;
    const splitedDate = relativeDateUpdated?.split(' ');
    const wordTime = splitedDate?.[1];
    if (wordTime === 'months' || wordTime === 'month') {
      timeAgo = wordTime.substring(0, 2);
    } else {
      timeAgo = wordTime?.[0]!;
    }
    const time = splitedDate?.[0];
    const ago = splitedDate?.[2];

    return `${time}${timeAgo} ${hasAgoWords ? ago : ''}`;
  }

  return relativeDateUpdated;
};

export const getNewImageUrl = ({
  token,
  imageUrl,
}: {
  token: string;
  imageUrl: string;
}): string => {
  if (!imageUrl) return '';
  return `${window.location.origin}/resources/u/r/load/?url=${encodeURIComponent(imageUrl)}&token=${token}`;
};

// get File Extension
export const getFileExtension = (fileName: string): string => {
  return fileName.split('.').pop() || '';
};

export const formatTimeAgoCompact = (baseDate: string | Date): string => {
  if (!baseDate || baseDate === '') return '';

  const now = new Date();

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const isoUTC = new Date(`${baseDate}Z`).toISOString();

  const zonedDate = toZonedTime(isoUTC, timeZone);

  const seconds = differenceInSeconds(now, zonedDate);

  if (seconds < 60) {
    return `${seconds} ${seconds === 1 ? 'second' : 'seconds'} ago`;
  }

  const minutes = differenceInMinutes(now, zonedDate);
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }

  const hours = differenceInHours(now, zonedDate);
  if (hours < 24) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }

  const months = differenceInMonths(now, zonedDate);
  if (months < 1) {
    const days = differenceInDays(now, zonedDate);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  if (months < 12) {
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }

  const years = differenceInYears(now, zonedDate);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
};

// Display the date and time in 00:00:00 AM MM/DD/YYYY
export const formatDateTime = (
  input: string | Date,
  timeZone?: string,
): string => {
  const dateTime = typeof input === 'string' ? new Date(input) : input;

  const time: string = dateTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone,
  });

  const formattedDate: string = dateTime.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  });

  return `${time} ${formattedDate}`;
};
