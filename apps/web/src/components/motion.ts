import type { Variants } from "framer-motion";
export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 280, damping: 28 } },
};
