import { useLayoutEffect, type DependencyList, type RefObject } from "react";
import { gsap } from "@/lib/gsap";

/** gsap.context() with automatic cleanup (the callback may return its own cleanup function). Selector text inside `fn` is scoped to `scope`. */
export function useGsapContext(
  fn: (self: gsap.Context) => void | (() => void),
  scope: RefObject<Element | null>,
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    let cleanup: void | (() => void);
    const ctx = gsap.context((self) => {
      cleanup = fn(self);
    }, scope as RefObject<Element>);
    return () => {
      if (cleanup) cleanup();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** gsap.matchMedia() with automatic cleanup, for desktop / mobile / reduced-motion variants. */
export function useGsapMatchMedia(
  setup: (mm: gsap.MatchMedia) => void,
  scope: RefObject<Element | null>,
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope as RefObject<Element>);
    setup(mm);
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
