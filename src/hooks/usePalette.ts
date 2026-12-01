import { useSyncExternalStore } from "react";

let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const setPaletteOpen = (v: boolean) => {
  if (open === v) return;
  open = v;
  emit();
};
export const togglePalette = () => setPaletteOpen(!open);

export function usePaletteOpen() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => open,
    () => false,
  );
}
