import { useRef } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/hooks/useTheme";

/**
 * Illustrated sun that morphs to a crescent moon. Rays retract (CSS), the disc grows and a mask
 * circle slides in to cut the crescent (Framer Motion). The reveal itself is the View Transition in useTheme.
 */
export function ThemeToggle() {
  const { isDark, toggle } = useTheme();
  const ref = useRef<HTMLButtonElement>(null);

  const onClick = () => {
    const r = ref.current?.getBoundingClientRect();
    toggle(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      title={`Switch to ${isDark ? "light" : "dark"} theme (T)`}
      className="grid size-11 place-items-center rounded-full border-[1.5px] border-foreground bg-elevated shadow-btn transition-[translate,box-shadow] hover:shadow-btn-lg hover:[translate:-2px_-2px] active:[translate:2px_2px] active:shadow-none"
    >
      <svg viewBox="0 0 24 24" className="size-8 overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="sun-grad" cx="38%" cy="35%" r="75%">
            <stop offset="0%" style={{ stopColor: "hsl(var(--sun-glow))" }} />
            <stop offset="100%" style={{ stopColor: "hsl(var(--sun-core))" }} />
          </radialGradient>
          <mask id="moon-cut">
            <rect x="-4" y="-4" width="32" height="32" fill="hsl(0 0% 100%)" /> {/* luminance mask: white = visible */}
            <motion.circle
              fill="hsl(0 0% 0%)" /* luminance mask: black = cut out (not a visible UI colour) */
              initial={false}
              animate={isDark ? { cx: 16.5, cy: 8.5, r: 6.5 } : { cx: 30, cy: -6, r: 6.5 }}
              transition={{ type: "spring", stiffness: 140, damping: 18 }}
            />
          </mask>
        </defs>
        <g className="sun-rays-wrap">
          <g className="sun-rays-spin" stroke="hsl(var(--sun-core))" strokeWidth="1.7" strokeLinecap="round">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              const long = i % 2 === 0;
              const r1 = 8.2;
              const r2 = long ? 10.9 : 9.8;
              return <line key={i} x1={12 + Math.cos(a) * r1} y1={12 + Math.sin(a) * r1} x2={12 + Math.cos(a) * r2} y2={12 + Math.sin(a) * r2} />;
            })}
          </g>
        </g>
        <motion.circle
          className="sun-disc"
          cx="12"
          cy="12"
          initial={false}
          animate={{ r: isDark ? 7.5 : 5.6, rotate: isDark ? -25 : 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 16 }}
          style={{ transformOrigin: "12px 12px" }}
          mask="url(#moon-cut)"
        />
      </svg>
    </button>
  );
}
