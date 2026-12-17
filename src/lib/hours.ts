export const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export const OPEN_MINUTES = 8 * 60;
export const CLOSE_MINUTES = 21 * 60;
export const HOURS_LABEL = '8:00 AM – 9:00 PM';

export interface ManilaTime {
  dayIndex: number;
  minutes: number;
  hour: number;
  minute: number;
}

const MANILA_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Manila',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const WEEKDAY_INDEX: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

export function getManilaTime(date: Date = new Date()): ManilaTime {
  const parts = MANILA_FORMATTER.formatToParts(date);
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0') % 24;
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0');

  return {
    dayIndex: WEEKDAY_INDEX[weekday] ?? 0,
    minutes: hour * 60 + minute,
    hour,
    minute,
  };
}

export function isOpenAt(minutes: number): boolean {
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}

export function formatManilaTime({ hour, minute }: Pick<ManilaTime, 'hour' | 'minute'>): string {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${String(minute).padStart(2, '0')} ${suffix}`;
}
