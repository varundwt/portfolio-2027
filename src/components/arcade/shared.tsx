import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { logoUrl, type Logo } from "@/data/skills";
import { CtaButton } from "@/components/ui/CtaButton";
import { cn } from "@/lib/utils";

export type Phase = "idle" | "playing" | "over";

/** Same frame as the physics pit so the three games swap in place. */
export const frameClass =
  "relative h-[560px] select-none overflow-hidden rounded-2xl border-[1.5px] border-foreground bg-elevated shadow-hard md:h-[500px]";
export const dotsStyle: CSSProperties = {
  backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.16) 1.2px, transparent 1.2px)",
  backgroundSize: "22px 22px",
};

export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

// ── Imperative chips (games spawn and recycle dozens per second, so they bypass React) ──────────────
const BUG_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/></svg>';
const STAR_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';
const COFFEE_SVG =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>';

export type ChipKind = "skill" | "bug" | "boss" | "coffee" | "jackpot";

const CHIP_BASE =
  "pointer-events-none absolute left-0 top-0 inline-flex items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-ink font-semibold leading-none will-change-transform shadow-[2px_2px_0_hsl(var(--ink))]";
const CHIP_KIND: Record<ChipKind, string> = {
  skill: "bg-paper px-3.5 py-2 text-[13px] text-ink",
  bug: "bg-ink px-3.5 py-2 text-[13px] text-paper",
  boss: "bg-ink px-5 py-3 text-[15px] text-paper ring-2 ring-accent",
  coffee: "bg-mustard px-3.5 py-2 text-[13px] text-ink",
  jackpot: "bg-mustard px-4 py-2.5 text-[14px] font-bold text-ink ring-2 ring-accent",
};

export function chipEl(label: string, kind: ChipKind, logo?: Logo): HTMLSpanElement {
  const el = document.createElement("span");
  el.className = `${CHIP_BASE} ${CHIP_KIND[kind]}`;
  const url = logo ? logoUrl(logo) : undefined;
  if (kind === "bug" || kind === "boss") el.insertAdjacentHTML("beforeend", BUG_SVG);
  else if (kind === "coffee") el.insertAdjacentHTML("beforeend", COFFEE_SVG);
  else if (kind === "jackpot") el.insertAdjacentHTML("beforeend", STAR_SVG);
  else if (url) {
    const img = new Image(18, 18);
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";
    img.className = "size-[18px] object-contain";
    img.onerror = () => img.remove();
    img.src = url;
    el.appendChild(img);
  }
  el.appendChild(document.createTextNode(label));
  el.style.opacity = "0";
  return el;
}

/** Floating score tag that rises and fades, then removes itself. */
export function popAt(parent: HTMLElement, x: number, y: number, text: string, tone: "good" | "bad" | "plain" = "plain") {
  const el = document.createElement("span");
  el.textContent = text;
  el.className = cn(
    "pointer-events-none absolute left-0 top-0 z-30 whitespace-nowrap rounded-md border-[1.5px] border-ink px-2 py-0.5 font-mono text-[12px] font-semibold",
    tone === "good" && "bg-accent text-accent-foreground",
    tone === "bad" && "bg-ink text-paper",
    tone === "plain" && "bg-paper text-ink",
  );
  parent.appendChild(el);
  const w = el.offsetWidth;
  const base = `translate3d(${x - w / 2}px, ${y}px, 0)`;
  const a = el.animate(
    [
      { transform: `${base} scale(0.8)`, opacity: 1 },
      { transform: `${base} translateY(-58px) scale(1.15)`, opacity: 0 },
    ],
    { duration: 850, easing: "cubic-bezier(.2,.7,.3,1)" },
  );
  a.onfinish = () => el.remove();
}

/** Quick screen shake for the frame (Web Animations, no state). */
export function shake(el: HTMLElement) {
  el.animate(
    [
      { transform: "translate3d(0,0,0)" },
      { transform: "translate3d(-6px,2px,0)" },
      { transform: "translate3d(5px,-2px,0)" },
      { transform: "translate3d(-3px,1px,0)" },
      { transform: "translate3d(0,0,0)" },
    ],
    { duration: 260, easing: "ease-out" },
  );
}

// ── Best score, per game, kept in localStorage ────────────────────────────────────────────────────
export function useBest(key: string) {
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  /** Saves when it beats the stored best. Returns true for a new personal best. */
  const report = useCallback(
    (score: number) => {
      let prev = 0;
      try {
        prev = Number(localStorage.getItem(key)) || 0;
      } catch {
        /* private mode */
      }
      if (score > prev && score > 0) {
        try {
          localStorage.setItem(key, String(score));
        } catch {
          /* private mode */
        }
        setBest(score);
        return true;
      }
      return false;
    },
    [key],
  );
  return { best, report };
}

// ── HUD pieces ────────────────────────────────────────────────────────────────────────────────────
export function StatPill({ k, v, tone }: { k: string; v: ReactNode; tone?: "accent" }) {
  return (
    <span
      className={cn(
        "label tnum inline-flex items-baseline gap-2 rounded-md border-[1.5px] border-foreground px-2.5 py-1",
        tone === "accent" ? "bg-accent !text-accent-foreground" : "bg-background/90 text-foreground",
      )}
    >
      {k}
      <b className="font-display text-[1.15rem] font-semibold leading-none tracking-normal">{v}</b>
    </span>
  );
}

export function Hearts({ lives, max = 3 }: { lives: number; max?: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border-[1.5px] border-foreground bg-background/90 px-2.5 py-1.5" aria-label={`${lives} lives left`}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className={cn("size-[18px] transition-transform duration-200", i < lives ? "scale-100 text-accent" : "scale-75 text-foreground/25")} fill="currentColor" stroke="hsl(var(--foreground))" strokeWidth="1.6" strokeLinejoin="round">
          <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.7 1.1 5.4 3.2 1.7-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" />
        </svg>
      ))}
    </span>
  );
}

export function StartCard({ title, text, hint, best, cta, onStart }: { title: ReactNode; text: string; hint: string; best: number; cta: string; onStart: () => void }) {
  return (
    <div className="absolute inset-0 z-40 grid place-items-center p-4">
      <div className="w-full max-w-[360px] rounded-2xl border-[1.5px] border-foreground bg-background/92 p-6 text-center shadow-hard backdrop-blur-sm">
        <p className="label flex items-center justify-center gap-2 text-foreground">
          <span className="size-1.5 rotate-45 bg-accent" />
          Mini game
        </p>
        <h4 className="mt-3 font-display text-[2rem] leading-none tracking-[-0.02em]">{title}</h4>
        <p className="mt-3 text-[14px] leading-snug text-secondary">{text}</p>
        <p className="label mt-3">{hint}</p>
        <div className="mt-5 flex items-center justify-center gap-4">
          <CtaButton className="!px-5 !py-2.5 !text-[14px]" onClick={onStart}>
            {cta}
          </CtaButton>
          {best > 0 && <span className="label tnum">Best {best}</span>}
        </div>
      </div>
    </div>
  );
}

export function OverCard({ rank, score, line, best, newBest, onAgain }: { rank: string; score: number; line: string; best: number; newBest: boolean; onAgain: () => void }) {
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-background/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[340px] rounded-2xl border-[1.5px] border-foreground bg-elevated p-6 text-center shadow-hard">
        <p className="label text-foreground">Game over</p>
        <p className="mt-2 font-display text-[2.2rem] leading-none tracking-[-0.03em]">
          <i className="heading-accent">{rank}</i>
        </p>
        <p className="mt-4 flex items-baseline justify-center gap-2">
          <span className="tnum font-display text-[3.4rem] leading-none">{score}</span>
          <span className="label">points</span>
        </p>
        <p className="label tnum mt-2">
          {line} · Best {best}
        </p>
        {newBest && (
          <p className="mt-3 inline-block -rotate-2 rounded-md border-[1.5px] border-ink bg-mustard px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink">
            New personal best
          </p>
        )}
        <div className="mt-5 flex justify-center">
          <CtaButton className="!px-5 !py-2.5 !text-[14px]" onClick={onAgain}>
            Play again
          </CtaButton>
        </div>
      </div>
    </div>
  );
}
