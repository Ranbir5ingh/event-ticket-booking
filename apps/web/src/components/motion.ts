import type { Variants } from "framer-motion";

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

export const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 280, damping: 28 } },
};

/** Card settle — slight rotation from off-angle into place. */
export function settle(tilt: 1 | -1 = 1): Variants {
  return {
    hidden: { opacity: 0, y: 28, rotate: tilt * -3 },
    show: {
      opacity: 1,
      y: 0,
      rotate: tilt * 0.6,
      transition: { type: "spring", stiffness: 220, damping: 22 },
    },
  };
}

export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.7 },
  show: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 360, damping: 18 } },
};

export const spinIn: Variants = {
  hidden: { opacity: 0, scale: 0.2, rotate: -120 },
  show: {
    opacity: 1,
    scale: 1,
    rotate: -4,
    transition: { type: "spring", stiffness: 200, damping: 16, delay: 0.25 },
  },
};

export const tapeSlap: Variants = {
  hidden: { opacity: 0, y: -18, scaleX: 0.6 },
  show: {
    opacity: 1,
    y: 0,
    scaleX: 1,
    transition: { type: "spring", stiffness: 420, damping: 18, delay: 0.35 },
  },
};
