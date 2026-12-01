import { ArrowUp } from "lucide-react";
import { useLenis } from "@/hooks/useLenis";
import { CtaButton } from "@/components/ui/CtaButton";
import { LiveClock } from "./LiveClock";

/** Bottom bar: live clock, back-to-top and fine print. */
export function Footer() {
  const { scrollTo } = useLenis();
  return (
    <div className="wrap mt-24 pb-8 [padding-bottom:max(2rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-wrap items-center justify-between gap-6 border-t border-dashed border-foreground/30 pt-8">
        <LiveClock className="text-foreground" />
        <CtaButton variant="outline" onClick={() => scrollTo(0, { duration: 2 })} className="px-5 py-3">
          Back to basecamp
          <ArrowUp aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5" />
        </CtaButton>
      </div>
      <p className="label mt-8 normal-case tracking-normal">
        © 2026 Varun Pandey. Designed and coded by me with React, TypeScript, Tailwind CSS, GSAP, Framer Motion and Lenis.
      </p>
    </div>
  );
}
