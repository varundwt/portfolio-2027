import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface Props {
  /** How many lines to show before "Read more" (fractions allowed, e.g. 2.5). */
  lines: number;
  className?: string;
  children: ReactNode;
}

const MOBILE = "(max-width: 767px)";

/**
 * Paragraph that is cut to `lines` lines on mobile with a "Read more" toggle.
 * From the `md` breakpoint up it renders as a plain paragraph, untouched.
 */
export function ClampText({ lines, className, children }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState<number | null>(null); // px height while clamping, null on desktop
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(MOBILE);

    const measure = () => {
      if (!mq.matches) {
        setLimit(null);
        setOverflows(false);
        return;
      }
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.6;
      const px = lh * lines;
      setLimit(px);
      setOverflows(el.scrollHeight > px + 2);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [lines]);

  const clamped = limit !== null && overflows && !open;

  const toggle = () => {
    setOpen((v) => !v);
    // Layout height changed: let scroll-driven animations re-measure
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <div className={className}>
      <p
        id={id}
        ref={ref}
        style={clamped ? { maxHeight: limit! } : undefined}
        className={cn(
          "overflow-hidden md:!max-h-none",
          clamped && "[mask-image:linear-gradient(to_bottom,#000_55%,transparent)] md:[mask-image:none]",
        )}
      >
        {children}
      </p>
      {limit !== null && overflows && (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          className="label mt-2 inline-flex items-center gap-2 text-accent-text underline decoration-dotted underline-offset-4 md:hidden"
        >
          {open ? "Read less" : "Read more"}
        </button>
      )}
    </div>
  );
}
