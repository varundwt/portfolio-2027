import { useCallback, useSyncExternalStore } from "react";

export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Fine pointer with hover: mouse or trackpad (not touch). */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
export const useFinePointer = () => useMediaQuery(FINE_POINTER);
