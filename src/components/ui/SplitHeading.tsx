import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface Props {
  as?: ElementType;
  id?: string;
  className?: string;
  children: ReactNode;
  /** Animate when scrolled into view (default) */
  start?: string;
  delay?: number;
  stagger?: number;
}

/**
 * SplitText wrapper: lines rise out of a mask when scrolled into view.
 * Re-splits on resize / font load (autoSplit). Reduced motion gets a plain fade.
 */
export function SplitHeading({ as: Tag = "h2", id, className, children, start = "top 88%", delay = 0, stagger = 0.1 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGsapContext(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      gsap.from(el, { opacity: 0, duration: 0.6, scrollTrigger: { trigger: el, start, once: true } });
      return;
    }

    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self) => {
        // Room for descenders and italic overhang inside the clipping mask
        (self.masks as HTMLElement[] | undefined)?.forEach((m) => {
          m.style.setProperty("padding-bottom", "0.3em", "important");
          m.style.setProperty("margin-bottom", "-0.3em", "important");
          // Italic glyphs lean past their advance box on the right (the end of "GitHub", "journal")
          m.style.setProperty("padding-right", "0.3em", "important");
          m.style.setProperty("margin-right", "-0.3em", "important");
          m.style.setProperty("padding-left", "0.1em", "important");
          m.style.setProperty("margin-left", "-0.1em", "important");
        });
        return gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.2,
          delay,
          ease: "power4.out",
          stagger,
          scrollTrigger: { trigger: el, start, once: true },
        });
      },
    });
  }, ref);

  return (
    <Tag ref={ref} id={id} className={cn(className)}>
      {children}
    </Tag>
  );
}
