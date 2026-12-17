import type { RefObject } from 'react';
import { useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Maps the element's travel through the viewport to a small translate range.
 * Returns a constant zero motion value when the visitor prefers reduced motion.
 */
export function useParallax(ref: RefObject<HTMLElement | null>, distance: number) {
  const reduce = useReducedMotion();
  const zero = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const value = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return reduce ? zero : value;
}
