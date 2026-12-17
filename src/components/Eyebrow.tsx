import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { DURATION, EASE } from '../motion';

interface EyebrowProps {
  children: ReactNode;
  className?: string;
  reveal?: boolean;
  delay?: number;
  tone?: 'gold' | 'light';
}

export function Eyebrow({
  children,
  className = '',
  reveal = false,
  delay = 0,
  tone = 'gold',
}: EyebrowProps) {
  const classes = `rf-eyebrow rf-eyebrow--${tone} ${className}`.trim();

  if (!reveal) {
    return <p className={classes}>{children}</p>;
  }

  return (
    <m.p
      className={classes}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: DURATION.fast, ease: EASE, delay }}
    >
      {children}
    </m.p>
  );
}
