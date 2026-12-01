import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

interface CountOptions {
  from?: number;
  duration?: number;
  scrollTrigger?: ScrollTrigger.Vars;
}

/** Eased count-up on a text element. Reduced motion leaves the final value in place. */
export function countUp(el: HTMLElement, value: number, { from = 0, duration = 2, scrollTrigger }: CountOptions = {}) {
  if (prefersReducedMotion()) {
    el.textContent = String(value);
    return;
  }
  const state = { v: from };
  el.textContent = String(from);
  gsap.to(state, {
    v: value,
    duration,
    ease: "power3.out",
    scrollTrigger,
    onUpdate: () => {
      el.textContent = String(Math.round(state.v));
    },
    onComplete: () => {
      el.textContent = String(value);
    },
  });
}
