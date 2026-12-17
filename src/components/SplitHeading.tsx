import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { HERO_TIMING, lineGroup, lineGroupReduced, maskLine, maskLineReduced } from '../motion';

interface SplitHeadingProps {
  lines: ReactNode[];
  ariaLabel: string;
  as?: 'h1' | 'h2';
  id?: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

/** Display heading whose lines rise through a mask, one after another. */
export function SplitHeading({
  lines,
  ariaLabel,
  as = 'h1',
  id,
  className = '',
  delay = HERO_TIMING.firstLine,
  stagger = HERO_TIMING.lineStagger,
}: SplitHeadingProps) {
  const reduce = useReducedMotion();
  const containerVariants = reduce ? lineGroupReduced(delay) : lineGroup(delay, stagger);
  const childVariants = reduce ? maskLineReduced : maskLine;
  const classes = `rf-heading ${className}`.trim();

  const content = lines.map((line, index) => (
    <span className="rf-line" aria-hidden="true" key={index}>
      <m.span className="rf-line__inner" variants={childVariants}>
        {line}
      </m.span>
    </span>
  ));

  if (as === 'h2') {
    return (
      <m.h2
        id={id}
        className={classes}
        aria-label={ariaLabel}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.4 }}
      >
        {content}
      </m.h2>
    );
  }

  return (
    <m.h1
      id={id}
      className={classes}
      aria-label={ariaLabel}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {content}
    </m.h1>
  );
}
