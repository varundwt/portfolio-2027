import { useEffect, useRef } from "react";

type Handlers = Record<string, (e: KeyboardEvent) => void>;

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
};

/**
 * Single-key shortcuts (disabled while typing or when a modifier is held).
 * Keys use lowercase `e.key`. Use "mod+k" for Ctrl/Cmd combos (works while typing).
 */
export function useHotkeys(handlers: Handlers) {
  const ref = useRef(handlers);
  ref.current = handlers;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && !e.altKey) {
        const fn = ref.current[`mod+${key}`];
        if (fn) {
          e.preventDefault();
          fn(e);
        }
        return;
      }
      if (e.altKey || e.shiftKey || isTyping(e.target)) return;
      const fn = ref.current[key];
      if (fn) {
        e.preventDefault(); // otherwise the key is typed into an input the handler just focused
        fn(e);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
