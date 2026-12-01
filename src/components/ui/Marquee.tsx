import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/hooks/useLenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface Props {
  children: ReactNode;
  /** 1 = moves left, -1 = moves right */
  direction?: 1 | -1;
  /** Base speed in px per second */
  speed?: number;
  className?: string;
}

/**
 * Infinite marquee driven by the GSAP ticker. Speed reacts to Lenis scroll velocity,
 * flips with scroll direction and eases to a stop while hovered.
 */
export function Marquee({ children, direction = 1, speed = 55, className }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { getVelocity } = useLenis();
  const velocityRef = useRef(getVelocity);
  velocityRef.current = getVelocity;
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = track.current;
    const host = wrap.current;
    if (!el || !host || reduced) return;

    let pos = 0;
    let dirMul = 1;
    let hoverMul = 1;
    let hovering = false;
    let visible = true;
    let setX = gsap.quickSetter(el, "x", "px") as (v: number) => void;
    let half = el.scrollWidth / 2;

    const measure = () => {
      half = el.scrollWidth / 2;
      setX = gsap.quickSetter(el, "x", "px") as (v: number) => void;
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    const tick = (_t: number, deltaMs: number) => {
      if (!visible || !half) return;
      const dt = deltaMs / 1000;
      const v = velocityRef.current();
      // Scrolling up reverses the row; scroll speed boosts it
      const targetDir = v < -0.2 ? -1 : 1;
      dirMul += (targetDir - dirMul) * Math.min(1, dt * 4);
      hoverMul += ((hovering ? 0 : 1) - hoverMul) * Math.min(1, dt * 5);
      const boost = Math.min(Math.abs(v) * 28, 900);
      pos -= direction * dirMul * hoverMul * (speed + boost) * dt;
      pos = gsap.utils.wrap(-half, 0, pos);
      setX(pos);
    };
    gsap.ticker.add(tick);

    const enter = () => (hovering = true);
    const leave = () => (hovering = false);
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("focusin", enter);
    host.addEventListener("focusout", leave);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("focusin", enter);
      host.removeEventListener("focusout", leave);
      gsap.set(el, { clearProps: "x" });
    };
  }, [direction, speed, reduced]);

  return (
    <div
      ref={wrap}
      className={cn("mask-fade-x overflow-hidden", reduced && "overflow-x-auto no-scrollbar", className)}
    >
      <div ref={track} className="flex w-max gap-3 will-change-transform">
        <div className="flex shrink-0 gap-3">{children}</div>
        <div className="flex shrink-0 gap-3" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
