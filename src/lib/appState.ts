/**
 * Tiny readiness signal: the hero entrance timeline waits for the preloader
 * to finish. When the preloader is skipped, `markReady()` fires immediately.
 */
let ready = false;
const listeners = new Set<() => void>();

export const isAppReady = () => ready;

export function markReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((l) => l());
  listeners.clear();
}

/** Runs cb once the app is ready. Returns an unsubscribe function. */
export function onAppReady(cb: () => void): () => void {
  if (ready) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const PRELOAD_KEY = "vp-preloaded";
