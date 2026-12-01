import { motion, useScroll, useSpring } from "framer-motion";

/** 2px accent bar at the top, scaleX driven by page scroll progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[80] h-[2px] origin-left bg-accent" />;
}
