import { useMemo, useRef } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { markReady, PRELOAD_KEY } from "@/lib/appState";
import { profile } from "@/data/profile";

const RINGS = 7;

/** Nested, slightly wobbly closed contours around a summit: a hand-drawn peak seen from above. */
function useRings() {
  return useMemo(
    () =>
      Array.from({ length: RINGS }, (_, k) => {
        const base = 14 + k * 15;
        const pts: string[] = [];
        const n = 90;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const wob = 1 + 0.14 * Math.sin(3 * a + k * 0.9) + 0.07 * Math.sin(5 * a + k * 2.1) + 0.04 * Math.sin(8 * a + k);
          const r = base * wob;
          pts.push(`${(100 + Math.cos(a) * r * 1.08).toFixed(2)} ${(100 + Math.sin(a) * r * 0.92).toFixed(2)}`);
        }
        return `M${pts.join("L")}Z`;
      }),
    [],
  );
}

/**
 * Once-per-session preloader (~1.8s): contour rings draw outward in, a flag is planted on the summit,
 * the altitude counter climbs 0 to 3,000 m, the name rises from a mask, then a curtain lifts.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const rings = useRings();

  useGsapContext(() => {
    const el = root.current!;
    const counter = el.querySelector<HTMLElement>("[data-counter]")!;
    const paths = el.querySelectorAll<SVGPathElement>("[data-ring]");
    const flag = el.querySelector("[data-flag]")!;
    const name = el.querySelector<HTMLElement>("[data-name]")!;
    const html = document.documentElement;
    html.style.overflow = "hidden";

    const split = SplitText.create(name, { type: "chars", mask: "chars", charsClass: "pre-char" });
    gsap.set(split.chars, { yPercent: 120 });
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(flag, { opacity: 0, y: 8, scale: 0.6, transformOrigin: "100px 100px" });

    const count = { v: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => {
        html.style.overflow = "";
        try {
          sessionStorage.setItem(PRELOAD_KEY, "1");
        } catch {
          /* ignore */
        }
        onDone();
      },
    });

    tl.to(count, { v: 3000, duration: 1.15, ease: "power2.inOut", onUpdate: () => (counter.textContent = Math.round(count.v).toLocaleString("en-US")) }, 0)
      .to(paths, { strokeDashoffset: 0, duration: 0.75, stagger: -0.08, ease: "power2.inOut" }, 0.05)
      .to(flag, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2.4)" }, 0.95)
      .to(split.chars, { yPercent: 0, duration: 0.7, stagger: 0.035, ease: "expo.out" }, 0.3)
      .to(el.querySelector("[data-content]"), { yPercent: -10, opacity: 0, duration: 0.5, ease: "power2.in" }, 1.25)
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.75, ease: "power4.inOut" }, 1.2)
      .add(() => markReady(), 1.7);

    return () => {
      html.style.overflow = "";
    };
  }, root);

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-background px-6 py-8 text-foreground [clip-path:inset(0_0_0%_0)] md:px-12"
    >
      <div data-content className="flex size-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="label">{profile.title}</span>
          <span className="label">Field guide · {profile.year}</span>
        </div>

        <div className="flex flex-col items-center gap-6">
          <svg viewBox="0 0 200 200" className="size-56 md:size-72" aria-hidden fill="none">
            {rings.map((d, i) => (
              <path
                key={i}
                data-ring
                pathLength={1}
                d={d}
                stroke="hsl(var(--foreground))"
                strokeOpacity={i % 3 === 0 ? 0.95 : 0.45}
                strokeWidth={i % 3 === 0 ? 1.6 : 0.9}
                strokeLinejoin="round"
              />
            ))}
            {/* Summit flag */}
            <g data-flag>
              <path d="M100 100V78" stroke="hsl(var(--foreground))" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M100 78l15 5.5-15 5.5z" fill="hsl(var(--accent))" stroke="hsl(var(--foreground))" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="100" cy="100" r="2.4" fill="hsl(var(--foreground))" />
            </g>
          </svg>
          <p data-name className="font-display text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-[-0.03em]">
            {profile.name}
          </p>
        </div>

        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-2">
            <span data-counter className="tnum font-display text-[clamp(3.5rem,12vw,9rem)] leading-[0.85] tracking-[-0.04em]">
              0
            </span>
            <span className="label pb-1">m</span>
          </div>
          <span className="label pb-2">Climbing…</span>
        </div>
      </div>
    </div>
  );
}
