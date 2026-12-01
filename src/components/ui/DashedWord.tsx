import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import type { Wink } from "@/data/profile";

interface Props {
  wink: Wink;
  children: ReactNode;
}

/**
 * Signature dashed word. Hover (mouse) or tap/Enter (touch, keyboard) shows a speech-bubble
 * tooltip with a wink. On desktop the bubble follows the cursor and the cursor ring becomes an eye.
 */
export function DashedWord({ wink, children }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 });

  // Anchor the bubble above the word (touch + keyboard)
  const anchor = useCallback(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set(r.left + r.width / 2);
    y.set(r.top);
    sx.jump(r.left + r.width / 2);
    sy.jump(r.top);
  }, [x, y, sx, sy]);

  const follow = (e: PointerEvent) => {
    x.set(e.clientX);
    y.set(e.clientY - 6);
  };

  // Touch: close on outside tap or scroll
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e.type === "pointerdown" && ref.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const t = window.setTimeout(() => window.addEventListener("pointerdown", close), 0);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", esc);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    x.set(e.clientX);
    y.set(e.clientY - 6);
    sx.jump(e.clientX);
    sy.jump(e.clientY - 6);
    setOpen(true);
  };
  const onMove = (e: PointerEvent) => e.pointerType === "mouse" && follow(e);
  const onLeave = (e: PointerEvent) => e.pointerType === "mouse" && setOpen(false);
  const onClick = (e: React.MouseEvent) => {
    // Mouse is handled by hover. Touch / pen taps toggle.
    if ((e.nativeEvent as unknown as { pointerType?: string }).pointerType === "mouse") return;
    anchor();
    setOpen((o) => !o);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      anchor();
      setOpen((o) => !o);
    }
  };

  return (
    <>
      <span
        ref={ref}
        data-nosplit
        data-cursor="wink"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        className="dashed-word"
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={onClick}
        onKeyDown={onKey}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) {
            anchor();
            setOpen(true);
          }
        }}
        onBlur={() => setOpen(false)}
      >
        {children}
      </span>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                id={id}
                role="tooltip"
                style={{ x: sx, y: sy }}
                className="pointer-events-none fixed left-0 top-0 z-[120]"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.6, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 4 }}
                  transition={{ type: "spring", stiffness: 520, damping: 26 }}
                  style={{ transformOrigin: "50% 100%" }}
                  className="-translate-x-1/2 -translate-y-full pb-3"
                >
                  <div className="relative flex max-w-[260px] -rotate-2 items-start gap-2 rounded-md border-[1.5px] border-foreground bg-mustard px-3.5 py-2.5 font-display text-[15px] font-medium leading-snug text-ink shadow-btn">
                    <span aria-hidden className="text-base leading-none">😉</span>
                    <span>{wink.fact}</span>
                    <span aria-hidden className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b-[1.5px] border-r-[1.5px] border-foreground bg-mustard" />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
