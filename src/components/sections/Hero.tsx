import { useRef } from "react";
import { ArrowDown, Download } from "lucide-react";
import { gsap, SplitText } from "@/lib/gsap";
import { onAppReady } from "@/lib/appState";
import { useGsapContext } from "@/hooks/useGsapContext";
import { useLenis } from "@/hooks/useLenis";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { FINE_POINTER } from "@/hooks/useMediaQuery";
import { heroWinks, profile } from "@/data/profile";
import { links } from "@/data/links";
import { CtaButton } from "@/components/ui/CtaButton";
import { DashedWord } from "@/components/ui/DashedWord";
import { LiveClock } from "@/components/layout/LiveClock";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const { scrollTo } = useLenis();

  useGsapContext(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduced = prefersReducedMotion();
    const fine = window.matchMedia(FINE_POINTER).matches;
    const disposers: Array<() => void> = [];
    let introDone = reduced;

    // ── Entrance ────────────────────────────────────────────
    if (reduced) {
      gsap.from(q("[data-fade], [data-name]"), { opacity: 0, duration: 0.8, stagger: 0.05 });
      gsap.set(q("[data-hl]"), { "--hl-progress": "100%" });
    } else {
      const parts = q("[data-name-part]").map((p) =>
        SplitText.create(p, { type: "chars", mask: "chars", charsClass: "name-char", aria: "none" }),
      );
      // Italic overhang (the "y", "P", "d") and descenders must not be clipped by the reveal masks.
      // Padding grows each mask's clip box, equal negative margins keep the layout unchanged.
      parts.forEach((p) =>
        p.masks.forEach((m) => {
          const s = (m as HTMLElement).style;
          s.setProperty("padding", "0.12em 0.32em 0.3em 0.14em", "important");
          s.setProperty("margin", "-0.12em -0.32em -0.3em -0.14em", "important");
        }),
      );
      const chars = parts.flatMap((p) => p.chars);
      const tagline = SplitText.create(q("[data-tagline]")[0], { type: "lines", mask: "lines", linesClass: "split-line" });

      gsap.set(chars, { yPercent: 125, rotate: 6 });
      gsap.set(tagline.lines, { yPercent: 115 });
      gsap.set(q("[data-fade]"), { opacity: 0, y: 24 });

      const tl = gsap
        .timeline({
          paused: true,
          defaults: { ease: "expo.out" },
          onComplete: () => {
            introDone = true;
            parts.forEach((p) => p.masks.forEach((m) => ((m as HTMLElement).style.overflow = "visible")));
          },
        })
        .to(chars, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.05 }, 0)
        .to(tagline.lines, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.55)
        .to(q("[data-hl]"), { "--hl-progress": "100%", duration: 0.9, ease: "power3.inOut" }, 1.3)
        .to(q("[data-fade='body']"), { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.75);
      disposers.push(onAppReady(() => tl.play()));

      // ── The letters are alive: weight and softness swell toward the cursor ──
      if (fine) {
        const letters = chars.map((c) => ({ el: c as HTMLElement, w: 380, s: 40, tw: 380, ts: 40 }));
        let inside = false;
        let mx = 0;
        let my = 0;
        const onMove = (e: PointerEvent) => {
          mx = e.clientX;
          my = e.clientY;
          const r = el.getBoundingClientRect();
          inside = e.clientY >= r.top && e.clientY <= r.bottom;
        };
        const tick = () => {
          letters.forEach((l) => {
            if (inside && introDone) {
              const r = l.el.getBoundingClientRect();
              const dx = mx - (r.left + r.width / 2);
              const dy = my - (r.top + r.height / 2);
              const f = Math.exp(-(dx * dx + dy * dy) / (2 * 190 * 190));
              l.tw = 380 + 520 * f;
              l.ts = 40 + 60 * f;
            } else {
              l.tw = 380;
              l.ts = 40;
            }
            l.w += (l.tw - l.w) * 0.14;
            l.s += (l.ts - l.s) * 0.14;
            if (Math.abs(l.tw - l.w) > 0.3 || Math.abs(l.ts - l.s) > 0.3) {
              l.el.style.fontVariationSettings = `"wght" ${l.w.toFixed(0)}, "SOFT" ${l.s.toFixed(0)}, "WONK" 1`;
            }
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        gsap.ticker.add(tick);
        disposers.push(() => {
          window.removeEventListener("pointermove", onMove);
          gsap.ticker.remove(tick);
        });
      }
    }

    return () => disposers.forEach((d) => d());
  }, root);

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-28 md:pt-32">
      <div className="wrap relative flex flex-1 flex-col">
        {/* Name + pitch */}
        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-8">
          <div className="relative lg:col-span-8">
            <h1 id="hero-title" data-name aria-label={profile.name} className="text-[clamp(4.5rem,24vw,10rem)] leading-[0.8] tracking-[-0.05em] text-foreground sm:text-[clamp(6rem,22vw,13rem)] lg:text-[clamp(7rem,14.5vw,15.5rem)]">
              <span data-name-part aria-hidden className="block" style={{ fontVariationSettings: '"wght" 380, "SOFT" 40, "WONK" 1' }}>
                {profile.firstName}
              </span>
              <span data-name-part aria-hidden className="block italic text-accent-text" style={{ fontVariationSettings: '"wght" 380, "SOFT" 40, "WONK" 1' }}>
                {profile.lastName}
              </span>
            </h1>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <p
              data-tagline
              className="max-w-[17ch] font-display text-[clamp(1.9rem,3.4vw,3rem)] leading-[1.04] tracking-[-0.025em] text-foreground"
            >
              I build it, speed it up, and make it{" "}
              <em data-hl className="hl serif-i font-normal">
                move.
              </em>
            </p>
            <p data-fade="body" className="max-w-[46ch] text-[15px] text-secondary md:text-base">
              Frontend developer with 3+ years of experience building{" "}
              <DashedWord wink={heroWinks.scalable}>scalable</DashedWord>,{" "}
              <DashedWord wink={heroWinks.perf}>high-performance</DashedWord> web applications with React,{" "}
              <DashedWord wink={heroWinks.nextjs}>Next.js</DashedWord> and TypeScript. Currently shipping a production e-learning platform at AAFT Online.
            </p>
            <div data-fade="body" className="flex flex-wrap items-center gap-2.5">
              <CtaButton href={links.resume} download target="_blank" rel="noopener noreferrer">
                <Download aria-hidden className="size-4" />
                Résumé
              </CtaButton>
              <CtaButton variant="outline" onClick={() => scrollTo("#talk")}>
                Say hello
              </CtaButton>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div data-fade="body" className="flex items-end justify-between gap-4 border-t-2 border-dotted border-foreground/35 pt-4">
          <button
            type="button"
            onClick={() => scrollTo("#about")}
            className="label group inline-flex items-center gap-2.5 text-foreground"
            aria-label="Scroll to the next section"
          >
            <span className="grid size-7 place-items-center rounded-full border-[1.5px] border-foreground bg-accent text-accent-foreground transition-transform group-hover:translate-y-0.5">
              <ArrowDown aria-hidden className="size-3.5" />
            </span>
            Start the climb
          </button>
          <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-5">
            <span className="label hidden sm:inline">{profile.locationShort}</span>
            <LiveClock />
          </div>
        </div>
      </div>
    </section>
  );
}
