import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "./useReducedMotion";

type Target = string | number | HTMLElement;
interface ScrollOpts {
  offset?: number;
  duration?: number;
  immediate?: boolean;
}

interface LenisContextValue {
  lenis: Lenis | null;
  scrollTo: (target: Target, opts?: ScrollOpts) => void;
  /** Current Lenis velocity (0 when Lenis is disabled) */
  getVelocity: () => number;
}

const easeOutExpo = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

// Module-level ref so non-React code (ticker callbacks) can read velocity
let current: Lenis | null = null;

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  scrollTo: () => {},
  getVelocity: () => 0,
});

export function LenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ duration: 1.15, easing: easeOutExpo, smoothWheel: true });
    current = instance;

    // Exact GSAP sync from the brief
    instance.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => instance.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      current = null;
      setLenis(null);
    };
  }, []);

  const scrollTo = useCallback(
    (target: Target, opts: ScrollOpts = {}) => {
      if (lenis) {
        lenis.scrollTo(target, { offset: opts.offset ?? 0, duration: opts.duration ?? 1.6, easing: easeOutExpo, immediate: opts.immediate });
        return;
      }
      // Fallback without Lenis (reduced motion)
      const behavior: ScrollBehavior = "auto";
      if (typeof target === "number") window.scrollTo({ top: target, behavior });
      else {
        const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0), behavior });
      }
    },
    [lenis],
  );

  const value = useMemo<LenisContextValue>(
    () => ({ lenis, scrollTo, getVelocity: () => current?.velocity ?? 0 }),
    [lenis, scrollTo],
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}

export const useLenis = () => useContext(LenisContext);

/** Stops Lenis while an overlay (menu, palette) is open. */
export function useLockScroll(locked: boolean) {
  const { lenis } = useLenis();
  useEffect(() => {
    if (!locked) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [locked, lenis]);
}
