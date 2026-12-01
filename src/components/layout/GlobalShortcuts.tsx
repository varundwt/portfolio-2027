import { copyEmail } from "@/hooks/useCopyToClipboard";
import { useHotkeys } from "@/hooks/useHotkeys";
import { togglePalette, usePaletteOpen } from "@/hooks/usePalette";
import { toggleTheme } from "@/hooks/useTheme";

/** C = copy email, T = toggle theme, K or Ctrl/Cmd+K = palette. Ignored while typing. */
export function GlobalShortcuts() {
  const paletteOpen = usePaletteOpen();
  useHotkeys({
    c: () => !paletteOpen && void copyEmail(),
    t: () => !paletteOpen && toggleTheme(),
    k: () => !paletteOpen && togglePalette(),
    "mod+k": togglePalette,
  });
  return null;
}
