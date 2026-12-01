import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type CursorState = "default" | "link" | "view" | "drag" | "text" | "wink";

const SCALE: Record<CursorState, number> = { default: 1, link: 1.45, view: 1.9, drag: 1.9, text: 0.5, wink: 1.6 };
const LABEL: Partial<Record<CursorState, string>> = { view: "View", drag: "Drag" };

const INTERACTIVE = "a, button, [role='button'], summary, label, select, [data-cursor='link']";
const TEXTUAL = "p, h1, h2, h3, h4, li, input, textarea";

function detect(target: EventTarget | null): CursorState {
  const el = target instanceof Element ? target : null;
  if (!el) return "default";
  const explicit = el.closest<HTMLElement>("[data-cursor]")?.dataset.cursor as CursorState | undefined;
  if (explicit && explicit in SCALE) return explicit;
  if (el.closest(INTERACTIVE)) return "link";
  if (el.closest(TEXTUAL)) return "text";
  return "default";
}

/**
 * Survey-reticle cursor: accent dot + lerped ring with compass ticks that rotate on interactive targets.
 * Context states come from `data-cursor` attributes or the element type. Fine pointers only.
 */
export function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;

  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const ringBody = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CursorState>("default");

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    const dotEl = dot.current!;
    const ringEl = ring.current!;
    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let shown = false;

    const setDot = gsap.quickSetter(dotEl, "css");
    const setRing = gsap.quickSetter(ringEl, "css");

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!shown) {
        shown = true;
        pos.x = mouse.x;
        pos.y = mouse.y;
        gsap.to([dotEl, ringEl], { opacity: 1, duration: 0.3 });
      }
    };
    const onOver = (e: PointerEvent) => setState(detect(e.target));
    const onLeave = () => {
      shown = false;
      gsap.to([dotEl, ringEl], { opacity: 0, duration: 0.2 });
    };
    const onDown = () => gsap.to(ringBody.current, { scale: "*=0.8", duration: 0.15, overwrite: "auto" });
    const onUp = () => setState((s) => s); // scale restored by the state effect

    const tick = (_t: number, dtMs: number) => {
      // Frame-rate independent lerp (~0.15 at 60fps)
      const k = 1 - Math.pow(1 - 0.15, (dtMs || 16.7) / 16.7);
      pos.x += (mouse.x - pos.x) * k;
      pos.y += (mouse.y - pos.y) * k;
      setDot({ x: mouse.x, y: mouse.y });
      setRing({ x: pos.x, y: pos.y });
    };
    gsap.ticker.add(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      root.classList.remove("custom-cursor");
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !ringBody.current) return;
    gsap.to(ringBody.current, { scale: SCALE[state], rotation: state === "link" || state === "wink" ? 45 : state === "drag" ? -90 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
  }, [state, enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[150] text-foreground">
      <div ref={dot} className="fixed left-0 top-0 opacity-0">
        <div className="-ml-[3.5px] -mt-[3.5px] size-[7px] rounded-full bg-accent ring-1 ring-foreground" />
      </div>
      <div ref={ring} className="fixed left-0 top-0 opacity-0">
        <div className="-ml-[22px] -mt-[22px] grid size-11 place-items-center">
          {/* Survey reticle: ring plus four compass ticks */}
          <div ref={ringBody} className="absolute inset-0">
            <svg viewBox="0 0 44 44" className="size-full" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
              <circle cx="22" cy="22" r="13.5" />
              <path d="M22 2v9M22 33v9M2 22h9M33 22h9" />
            </svg>
          </div>
          {state === "wink" ? (
            <Eye className="relative size-4 animate-pulse text-accent-text" strokeWidth={2} />
          ) : (
            LABEL[state] && (
              <span className="relative whitespace-nowrap rounded bg-foreground px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase leading-none tracking-[0.1em] text-background">
                {LABEL[state]}
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
