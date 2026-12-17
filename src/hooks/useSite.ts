import { useEffect, useState } from 'react';
import { DAYS, getManilaTime, isOpenAt, type ManilaTime } from '../lib/hours';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

export function usePointerFine(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)');
}

export function useScrolled(threshold = 12): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);

  return scrolled;
}

export interface ManilaStatus extends ManilaTime {
  isOpen: boolean;
  today: (typeof DAYS)[number];
}

export function useManilaStatus(): ManilaStatus {
  const [time, setTime] = useState<ManilaTime>(() => getManilaTime());

  useEffect(() => {
    const update = () => setTime(getManilaTime());
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return {
    ...time,
    isOpen: isOpenAt(time.minutes),
    today: DAYS[time.dayIndex],
  };
}
