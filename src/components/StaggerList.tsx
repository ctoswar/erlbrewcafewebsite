import type { ReactNode } from 'react';
import { m, useReducedMotion } from 'motion/react';
import {
  VIEWPORT,
  fadeOnlyItem,
  fadeUpItem,
  hoverLift,
  staggerGroup,
  staggerGroupReduced,
} from '../motion';

interface StaggerListProps {
  children: ReactNode;
  as?: 'div' | 'ul' | 'ol';
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  amount?: number;
  ariaLabel?: string;
  id?: string;
}

/** Container that reveals its <StaggerItem> children one after another. */
export function StaggerList({
  children,
  as = 'div',
  className,
  delay = 0,
  stagger = 0.08,
  once = VIEWPORT.once,
  amount = VIEWPORT.amount,
  ariaLabel,
  id,
}: StaggerListProps) {
  const reduce = useReducedMotion();
  const variants = reduce ? staggerGroupReduced(delay) : staggerGroup(delay, stagger);
  const viewport = { once, amount };

  if (as === 'ul') {
    return (
      <m.ul
        id={id}
        className={className}
        aria-label={ariaLabel}
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {children}
      </m.ul>
    );
  }

  if (as === 'ol') {
    return (
      <m.ol
        id={id}
        className={className}
        aria-label={ariaLabel}
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
      >
        {children}
      </m.ol>
    );
  }

  return (
    <m.div
      id={id}
      className={className}
      aria-label={ariaLabel}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
    >
      {children}
    </m.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  as?: 'div' | 'li' | 'article';
  className?: string;
  lift?: boolean;
}

/** A single child of <StaggerList>. Pass `lift` for a gentle hover raise. */
export function StaggerItem({ children, as = 'div', className, lift = false }: StaggerItemProps) {
  const reduce = useReducedMotion();
  const variants = reduce ? fadeOnlyItem : fadeUpItem;
  const liftProps = lift && !reduce ? { whileHover: hoverLift } : {};

  if (as === 'li') {
    return (
      <m.li className={className} variants={variants} {...liftProps}>
        {children}
      </m.li>
    );
  }

  if (as === 'article') {
    return (
      <m.article className={className} variants={variants} {...liftProps}>
        {children}
      </m.article>
    );
  }

  return (
    <m.div className={className} variants={variants} {...liftProps}>
      {children}
    </m.div>
  );
}
