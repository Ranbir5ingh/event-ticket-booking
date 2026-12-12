import type { Variants } from "framer-motion";
export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 26 } },
};
