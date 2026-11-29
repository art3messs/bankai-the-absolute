import type { Transition, Variants } from "framer-motion";

/**
 * Shared Motion System Tokens (MONOGRID-inspired Editorial Choreography)
 * Consistent physics, restrained easing curves, and GPU-composited transitions.
 */

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
export const EASE_SNAPPY = [0.16, 1, 0.3, 1] as const;

export const SPRING_CURSOR = {
  damping: 26,
  stiffness: 380,
  mass: 0.45,
} as const;

export const SPRING_CURSOR_PREVIEW = {
  damping: 24,
  stiffness: 220,
  mass: 0.65,
} as const;

export const SPRING_MAGNETIC = {
  damping: 18,
  stiffness: 240,
  mass: 0.4,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.14,
} as const;

export const VIEWPORT_EDITORIAL = {
  once: true,
  amount: "some" as const,
} as const;

export const TRANSITION_EDITORIAL: Transition = {
  duration: 0.68,
  ease: EASE_EDITORIAL,
};

export const curtainRevealVariants: Variants = {
  hidden: {
    opacity: 0.35,
    clipPath: "inset(8% 0% 8% 0% round 16px)",
  },
  visible: {
    opacity: 1,
    clipPath: "inset(0% 0% 0% 0% round 16px)",
    transition: {
      duration: 0.85,
      ease: EASE_EDITORIAL,
    },
  },
};

export const sectionRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 26,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.72,
      ease: EASE_EDITORIAL,
    },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.04,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.56,
      ease: EASE_EDITORIAL,
    },
  },
};

export const modalOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.28, ease: EASE_EDITORIAL },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.22, ease: "easeIn" },
  },
};

export const modalSurfaceVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 18 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.42, ease: EASE_EDITORIAL },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: 0.24, ease: "easeIn" },
  },
};
