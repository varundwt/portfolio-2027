import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { links, navLinks } from "@/data/links";
import { useLockScroll } from "@/hooks/useLenis";
import { cn } from "@/lib/utils";
import { LiveClock } from "./LiveClock";

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  active: string;
}

export function MobileMenu({ open, onClose, onNavigate, active }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useLockScroll(open);

  // Escape to close + simple focus trap
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !ref.current) return;
      const f = ref.current.querySelectorAll<HTMLElement>("a[href], button");
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[65] flex flex-col bg-background px-6 pb-8 pt-28 lg:hidden"
          data-lenis-prevent
        >
          <ul className="flex flex-1 flex-col justify-center gap-1">
            {navLinks.map((n, i) => (
              <li key={n.id} className="overflow-hidden">
                <motion.a
                  href={`#${n.id}`}
                  initial={{ y: "110%" }}
                  animate={{ y: 0, transition: { delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
                  exit={{ y: "110%", transition: { duration: 0.2 } }}
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    window.setTimeout(() => onNavigate(n.id), 350);
                  }}
                  className={cn("flex items-baseline gap-4 py-1 font-display text-[clamp(2.75rem,13vw,5rem)] leading-[1.02] tracking-[-0.035em]", active === n.id ? "italic text-accent-text" : "text-foreground")}
                >
                  <span className="label tnum">{String(i + 1).padStart(2, "0")}</span>
                  {n.label}
                </motion.a>
              </li>
            ))}
          </ul>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6 } }}
            exit={{ opacity: 0 }}
            className="space-y-4 border-t-2 border-dotted border-foreground/40 pt-6"
          >
            <a href={links.emailHref} className="flex items-center justify-between font-display text-xl text-foreground">
              {links.email}
              <ArrowUpRight aria-hidden className="size-5" />
            </a>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <a href={links.phoneHref} className="label tnum">{links.phone}</a>
              <LiveClock />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
