import { type ElementType, type HTMLAttributes, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

interface Props extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  href?: string;
  target?: string;
  rel?: string;
  /** Lift on hover */
  lift?: boolean;
}

/** Card with a cursor-following radial spotlight and a theme-aware hover treatment. */
export function SpotlightCard({ as: Tag = "div", lift = true, className, children, onPointerMove, ...rest }: Props) {
  const handleMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
    onPointerMove?.(e);
  };

  return (
    <Tag
      onPointerMove={handleMove}
      className={cn(
        "card-surface spot overflow-hidden hover:border-accent/60 hover:[box-shadow:var(--card-highlight),var(--card-shadow-hover)]",
        lift && "transition-transform duration-500 ease-out hover:-translate-y-1.5",
        className,
      )}
      {...rest}
    >
      <span aria-hidden className="spotlight-layer" />
      {children}
    </Tag>
  );
}
