import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useState } from "react";
import { allSections } from "@/data/links";
import { useLenis } from "@/hooks/useLenis";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { cn } from "@/lib/utils";

/**
 * The trail: a dashed route down the right edge with a survey marker per waypoint.
 * The blue line fills as you climb; the active waypoint plants a flag.
 */
export function DotNav() {
  const active = useScrollSpy(allSections.map((s) => s.id));
  const { scrollTo } = useLenis();
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const activeIndex = allSections.findIndex((s) => s.id === active);

  return (
    <nav aria-label="Section navigation" className="fixed right-4 top-1/2 z-[60] hidden -translate-y-1/2 xl:block">
      <div className="relative">
        {/* Route line */}
        <span aria-hidden className="absolute bottom-2.5 right-[9.5px] top-2.5 w-0 border-l-2 border-dashed border-foreground/25" />
        <motion.span aria-hidden style={{ scaleY: fill }} className="absolute bottom-2.5 right-[9px] top-2.5 w-[3px] origin-top rounded-full bg-accent" />

        <ul className="relative flex flex-col items-end gap-[14px]">
          {allSections.map((s, i) => {
            const isActive = active === s.id;
            const passed = i <= activeIndex;
            const show = hovered === s.id || isActive;
            return (
              <li key={s.id} className="relative flex items-center">
                <AnimatePresence>
                  {show && (
                    <motion.span
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      className={cn(
                        "label pointer-events-none absolute right-7 whitespace-nowrap rounded-md border-[1.5px] px-2.5 py-0.5",
                        isActive ? "border-foreground bg-accent text-accent-foreground shadow-hard-sm" : "border-foreground/40 bg-elevated text-foreground",
                      )}
                    >
                      <span className="opacity-60">{String(i + 1).padStart(2, "0")}</span> {s.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                <a
                  href={`#${s.id}`}
                  aria-label={`Go to ${s.label}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(s.id === "hero" ? 0 : `#${s.id}`);
                  }}
                  onPointerEnter={() => setHovered(s.id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(s.id)}
                  onBlur={() => setHovered(null)}
                  className="grid size-5 place-items-center"
                >
                  <span
                    className={cn(
                      "block rotate-45 border-[1.5px] border-foreground transition-all duration-300",
                      isActive ? "size-3 bg-accent" : passed ? "size-2 bg-foreground" : "size-2 bg-background hover:bg-accent",
                    )}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
