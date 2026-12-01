import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Variant = "filled" | "outline" | "icon" | "ghost";

// Chunky "printed" buttons: ink border, hard offset shadow that collapses when pressed.
const base =
  "group relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[translate,box-shadow,background-color,color] duration-200";
const press = "border-[1.5px] border-foreground shadow-btn hover:shadow-btn-lg hover:[translate:-2px_-2px] active:shadow-none active:[translate:3px_3px]";
const variants: Record<Variant, string> = {
  filled: `${press} bg-accent px-6 py-3.5 text-[14px] text-accent-foreground`,
  outline: `${press} bg-elevated px-6 py-3.5 text-[14px] text-foreground`,
  ghost: "px-4 py-2 text-[14px] text-secondary hover:text-accent-text",
  icon: `${press} size-12 bg-elevated text-foreground`,
};

type CommonProps = { variant?: Variant; children: ReactNode };
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

/** Printed-style button: lifts up-left with a bigger hard shadow on hover, presses flat on click. Renders an <a> when `href` is given, otherwise a <button>. */
export const CtaButton = forwardRef<HTMLAnchorElement | HTMLButtonElement, AnchorProps | ButtonProps>(
  function CtaButton({ variant = "filled", className, children, ...rest }, ref) {
    const cls = cn(base, variants[variant], className);

    return "href" in rest && rest.href !== undefined ? (
      <a ref={ref as React.Ref<HTMLAnchorElement>} className={cls} {...(rest as object)}>
        {children}
      </a>
    ) : (
      <motion.button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={cls} {...(rest as object)}>
        {children}
      </motion.button>
    );
  },
);
