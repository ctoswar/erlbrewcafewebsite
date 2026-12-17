import type { Transition, Variants } from 'motion/react';

/** One shared easing curve for every motion on the site. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.5,
  base: 0.65,
  slow: 0.8,
  hero: 0.9,
} as const;

export const SPRING = {
  magnetic: { stiffness: 220, damping: 18, mass: 0.4 },
  preview: { stiffness: 180, damping: 22, mass: 0.5 },
  progress: { stiffness: 140, damping: 30, restDelta: 0.001 },
} as const;

export const EASE_TRANSITION: Transition = {
  duration: DURATION.base,
  ease: EASE,
};

export const HERO_TIMING = {
  eyebrow: 0.05,
  firstLine: 0.22,
  lineStagger: 0.09,
  lede: 0.58,
  actions: 0.72,
  visual: 0.35,
} as const;

export const VIEWPORT = {
  once: true,
  amount: 0.22,
} as const;

export const VIEWPORT_SOFT = {
  once: true,
  amount: 0.12,
} as const;

/** Default reveal: fade and lift. Delay is supplied through `custom`. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE, delay },
  }),
};

/** Reduced-motion reveal: fade only. */
export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    transition: { duration: DURATION.fast, ease: EASE, delay },
  }),
};

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE },
  },
};

export const fadeOnlyItem: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

/** Masked line reveal for display headlines. */
export const maskLine: Variants = {
  hidden: { y: '112%' },
  visible: {
    y: '0%',
    transition: { duration: DURATION.hero, ease: EASE },
  },
};

export const maskLineReduced: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

export const lineGroup = (
  delay: number = 0,
  stagger: number = HERO_TIMING.lineStagger,
): Variants => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren: delay,
      staggerChildren: stagger,
    },
  },
});

export const lineGroupReduced = (delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren: delay,
      staggerChildren: 0,
    },
  },
});

export const staggerGroup = (delay = 0, stagger = 0.08): Variants => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren: delay,
      staggerChildren: stagger,
    },
  },
});

export const staggerGroupReduced = (delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren: delay,
      staggerChildren: 0,
    },
  },
});

export const mobileDrawer: Variants = {
  closed: { opacity: 0, y: -8 },
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASE },
  },
};

export const pageTransitionReduced: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

export const ROW_STAGGER = 0.035;

export const menuRow: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.fast, ease: EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

export const menuRowReduced: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.fast, ease: EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: DURATION.fast, ease: EASE },
  },
};

export const hoverLift = {
  y: -6,
  transition: { duration: DURATION.fast, ease: EASE },
} as const;

export const tapPress = { scale: 0.98 } as const;
