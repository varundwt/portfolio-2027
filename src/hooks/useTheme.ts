import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./useReducedMotion";

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();
const getTheme = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0a0f19" : "#e6edf4");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* storage unavailable: choice just won't persist */
  }
  listeners.forEach((l) => l());
}

/**
 * Toggle the theme. When `origin` is given and View Transitions are available,
 * a circular reveal grows from that point; otherwise a short colour fade runs.
 */
export function toggleTheme(origin?: { x: number; y: number }) {
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const root = document.documentElement;
  const reduced = prefersReducedMotion();

  if (typeof document.startViewTransition === "function" && !reduced) {
    const x = origin?.x ?? window.innerWidth - 40;
    const y = origin?.y ?? 40;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => flushSync(() => applyTheme(next)));
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    return;
  }

  if (!reduced) {
    root.classList.add("theme-fade");
    window.setTimeout(() => root.classList.remove("theme-fade"), 350);
  }
  applyTheme(next);
}

export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getTheme,
    () => "light" as Theme,
  );
  return { theme, isDark: theme === "dark", toggle: toggleTheme };
}
