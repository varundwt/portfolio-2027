import { useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface Props {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  delay?: number;
  y?: number;
  /** Animate direct children one after another instead of the wrapper */
  stagger?: number;
  start?: string;
}

/** Fade-up on scroll. Reduced motion: opacity only. */
export function Reveal({ as: Tag = "div", className, children, delay = 0, y = 36, stagger, start = "top 88%" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGsapContext(() => {
    const el = ref.current;
    if (!el) return;
    const targets = stagger !== undefined ? Array.from(el.children) : el;
    gsap.from(targets, {
      opacity: 0,
      y: prefersReducedMotion() ? 0 : y,
      duration: prefersReducedMotion() ? 0.5 : 1,
      delay,
      ease: "power3.out",
      stagger: stagger ?? 0,
      clearProps: "transform,opacity", // leave no inline transform so CSS hover transforms keep working
      scrollTrigger: { trigger: el, start, once: true },
    });
  }, ref);

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
