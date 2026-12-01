import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Download, Menu, Search, X } from "lucide-react";
import { allSections, links, navLinks } from "@/data/links";
import { profile } from "@/data/profile";
import { useLenis } from "@/hooks/useLenis";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { setPaletteOpen } from "@/hooks/usePalette";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { Monogram } from "./Monogram";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/** Top of the route is 0 m, the contact summit is 3,000 m. */
export const SUMMIT_M = 3000;

function Elevation() {
  const { scrollYProgress } = useScroll();
  const metres = useTransform(scrollYProgress, (v) => Math.round(Math.min(1, Math.max(0, v)) * SUMMIT_M).toLocaleString("en-US"));
  return (
    <p aria-hidden className="hidden items-baseline gap-1.5 xl:flex">
      <span className="label !text-[10px]">Elev.</span>
      <span className="tnum min-w-[4.2ch] text-right font-mono text-[13px] font-medium text-foreground">
        <motion.span>{metres}</motion.span>
      </span>
      <span className="label !text-[10px]">m</span>
    </p>
  );
}

export function Navbar() {
  const { scrollTo } = useLenis();
  const spy = useScrollSpy(allSections.map((s) => s.id));
  const active = spy; // sections without a nav link (GitHub, Impact, Hobbies, chat, contact) simply highlight nothing
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120);
        last = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(`#${id}`);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden && !menuOpen ? -110 : 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        className="fixed inset-x-0 top-0 z-[70]"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        {/* Paper fade so content never collides with the floating controls */}
        <div
          aria-hidden
          className={cn("pointer-events-none absolute inset-x-0 top-0 h-28 transition-opacity duration-300", scrolled && !menuOpen ? "opacity-100" : "opacity-0")}
          style={{ background: "linear-gradient(hsl(var(--background)) 25%, hsl(var(--background) / 0.85) 55%, transparent)" }}
        />

        <div className="wrap relative flex h-[76px] items-center justify-between gap-4">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              scrollTo(0);
            }}
            className="group flex items-center gap-3 text-foreground"
            aria-label={`${profile.name}, back to top`}
          >
            <span className="grid size-10 place-items-center rounded-lg border-[1.5px] border-foreground bg-accent text-accent-foreground shadow-btn transition-[translate,box-shadow] group-hover:shadow-btn-lg group-hover:[translate:-2px_-2px]">
              <Monogram className="size-6" />
            </span>
            <span className="hidden font-display text-[20px] leading-none tracking-[-0.02em] sm:block">
              Varun <i className="heading-accent">Pandey</i>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-0.5 rounded-full border border-foreground/15 bg-elevated/60 p-1 backdrop-blur-md lg:flex">
            {navLinks.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={go(n.id)}
                aria-current={active === n.id ? "location" : undefined}
                className={cn(
                  "relative block rounded-full px-3.5 py-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em] transition-colors",
                  active === n.id ? "text-foreground" : "text-secondary hover:text-foreground",
                )}
              >
                {active === n.id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-foreground/[0.08]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{n.label}</span>
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Elevation />
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search sections"
              title={`Search (${isMac ? "⌘" : "Ctrl"} K)`}
              className="hidden size-10 place-items-center rounded-full border border-foreground/20 bg-elevated/60 text-foreground backdrop-blur-md transition-colors hover:border-accent hover:text-accent-text md:grid"
            >
              <Search aria-hidden className="size-[18px]" />
            </button>
            <a
              href={links.resume}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="hidden items-center gap-2 rounded-full border-[1.5px] border-foreground bg-accent px-4 py-2 text-[13px] font-semibold text-accent-foreground shadow-btn transition-[translate,box-shadow] hover:shadow-btn-lg hover:[translate:-2px_-2px] active:shadow-none active:[translate:3px_3px] sm:inline-flex"
            >
              <Download aria-hidden className="size-3.5" />
              Resume
            </a>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid size-11 place-items-center rounded-full border-[1.5px] border-foreground bg-elevated text-foreground shadow-btn lg:hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={menuOpen ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={(id) => scrollTo(`#${id}`)} active={active} />
    </>
  );
}
