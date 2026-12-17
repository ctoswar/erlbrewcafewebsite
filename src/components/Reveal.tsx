import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { VIEWPORT, fadeOnly, fadeUp } from '../motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  once?: boolean;
  amount?: number;
  id?: string;
}

/** Fades and lifts its child into view once, with a fade-only fallback. */
export function Reveal({
  children,
  className,
  delay = 0,
  once = VIEWPORT.once,
  amount = VIEWPORT.amount,
  id,
}: RevealProps) {
  const reduce = useReducedMotion();
  const variants = reduce ? fadeOnly : fadeUp;

  return (
    <m.div
      id={id}
      className={className}
      variants={variants}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
    >
      {children}
    </m.div>
  );
}
