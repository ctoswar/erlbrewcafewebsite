import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { pageTransition, pageTransitionReduced } from '../motion';

/** Page entry: fade + 12px upward slide, reduced to a fade only. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const variants = reduce ? pageTransitionReduced : pageTransition;

  return (
    <m.main
      id="main"
      className="rf-main"
      variants={variants}
      initial="initial"
      animate="animate"
      tabIndex={-1}
    >
      {children}
    </m.main>
  );
}
