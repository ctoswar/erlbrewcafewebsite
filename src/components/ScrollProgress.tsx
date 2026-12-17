import { m, useScroll, useSpring } from 'motion/react';
import { SPRING } from '../motion';

/** Thin gold reading-progress line pinned above the header. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, SPRING.progress);

  return <m.div className="rf-progress" style={{ scaleX }} aria-hidden="true" />;
}
