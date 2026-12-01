import { motion } from "framer-motion";

/** VP monogram drawn with a single stroke. `animate` redraws on hover. */
export function Monogram({ className }: { className?: string }) {
  return (
    <motion.svg viewBox="0 0 64 64" className={className} aria-hidden initial="rest" whileHover="hover" animate="rest">
      <motion.path
        d="M10 18l11 28 11-28M38 46V18h9a9 9 0 010 18h-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{ rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 0.8, ease: "easeInOut" } } }}
      />
    </motion.svg>
  );
}
