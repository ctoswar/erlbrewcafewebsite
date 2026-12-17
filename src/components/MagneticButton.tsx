import type { PointerEvent, ReactNode } from 'react';
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { DURATION, EASE, SPRING, tapPress } from '../motion';
import { usePointerFine } from '../hooks/useSite';
import { IconArrowRight } from './icons';

export type ButtonVariant = 'primary' | 'outline' | 'gold' | 'light';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: ButtonVariant;
  className?: string;
  arrow?: boolean;
  disabled?: boolean;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  id?: string;
}

export function MagneticButton({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  className = '',
  arrow = true,
  disabled = false,
  target,
  rel,
  ariaLabel,
  id,
}: MagneticButtonProps) {
  const reduce = useReducedMotion();
  const finePointer = usePointerFine();
  const magnetic = Boolean(finePointer && !reduce);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING.magnetic);
  const springY = useSpring(y, SPRING.magnetic);

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (!magnetic || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * 0.14);
    y.set(offsetY * 0.22);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  const classes = `rf-btn rf-btn--${variant} ${className}`.trim();
  const content = (
    <>
      <span className="rf-btn__fill" aria-hidden="true" />
      <span className="rf-btn__label">{children}</span>
      {arrow ? <IconArrowRight className="rf-btn__arrow" /> : null}
    </>
  );

  const motionProps = {
    className: classes,
    style: { x: springX, y: springY },
    onPointerMove: handleMove,
    onPointerLeave: handleLeave,
    onPointerCancel: handleLeave,
    onBlur: handleLeave,
    whileTap: reduce || disabled ? undefined : tapPress,
    transition: { duration: DURATION.fast, ease: EASE },
  } as const;

  if (href) {
    return (
      <m.a
        {...motionProps}
        id={id}
        href={href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {content}
      </m.a>
    );
  }

  return (
    <m.button
      {...motionProps}
      id={id}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {content}
    </m.button>
  );
}
