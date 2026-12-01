import { useEffect, useRef, useState } from "react";
import type { Logo } from "@/data/skills";
import { clamp, cn } from "@/lib/utils";
import { Hearts, OverCard, StartCard, StatPill, chipEl, dotsStyle, frameClass, pick, popAt, rand, shake, useBest, type ChipKind, type Phase } from "./shared";

const LIVES = 3;
const LEVEL_EVERY = 6; // skills caught per level
const MISS_PENALTY = 1; // small nudge when a skill drops past the bag (never below 0)
const JACKPOT_POINTS = 10;
const BUGS = ["undefined", "NaN", "!important", "z-index: 9999", "Merge conflict", "CORS error", "404", "Memory leak", "Infinite loop"];
const RANKS = [
  { min: 0, name: "Intern" },
  { min: 25, name: "Junior dev" },
  { min: 70, name: "Mid-level" },
  { min: 130, name: "Senior" },
  { min: 220, name: "Staff engineer" },
];
const rankFor = (s: number) => [...RANKS].reverse().find((r) => s >= r.min)!.name;
const multFor = (combo: number) => Math.min(5, 1 + Math.floor(combo / 5));

interface Ent { el: HTMLSpanElement; x: number; y: number; w: number; h: number; vy: number; kind: ChipKind; tilt: number }

const levelFor = (caught: number) => 1 + Math.floor(caught / LEVEL_EVERY);
// Fall speed (px/s) climbs with every level
const speedFor = (level: number, t: number) => Math.min(560, 120 + (level - 1) * 42 + t * 0.8);

/**
 * Catch the gear: slide the backpack (mouse, finger or arrow keys) to catch falling skills.
 * Skills build a combo multiplier, bugs cost a life, coffee gives one back.
 */
export function CatchGame({ logos }: { logos: Logo[] }) {
  const outer = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const bagEl = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stats, setStats] = useState({ score: 0, combo: 0, lives: LIVES, caught: 0, level: 1 });
  const [newBest, setNewBest] = useState(false);
  const { best, report } = useBest("arcade-best-catch");
  const api = useRef({ start: () => {} });

  useEffect(() => {
    const frame = outer.current!;
    const field = area.current!;
    const bagNode = bagEl.current!;

    let W = field.clientWidth;
    let H = field.clientHeight;
    const BAG_H = 64;
    const bagW = () => clamp(W * 0.17, 100, 150);
    const bag = { x: W / 2, target: W / 2, tilt: 0 };
    const keys = { left: false, right: false };

    const g = { phase: "idle" as Phase, t: 0, spawnIn: 0.6, score: 0, combo: 0, lives: LIVES, caught: 0, level: 1 };
    let lastX = -1;
    let sinceJackpot = 0;
    let jackpotAt = Math.round(rand(9, 14)); // a jackpot drops every so often
    let ents: Ent[] = [];
    let raf = 0;
    let last = 0;
    let visible = false;

    const sync = () => setStats({ score: g.score, combo: g.combo, lives: g.lives, caught: g.caught, level: g.level });
    const clearEnts = () => {
      ents.forEach((e) => e.el.remove());
      ents = [];
    };
    const layout = () => {
      W = field.clientWidth;
      H = field.clientHeight;
      bagNode.style.width = `${bagW()}px`;
      bagNode.style.height = `${BAG_H}px`;
      bagNode.style.top = `${H - BAG_H - 8}px`;
    };

    const spawn = () => {
      const bugP = Math.min(0.3, 0.13 + g.t * 0.0028);
      const coffeeP = g.lives < LIVES ? 0.07 : 0.02;
      const r = Math.random();
      sinceJackpot++;
      let kind: ChipKind = r < coffeeP ? "coffee" : r < coffeeP + bugP ? "bug" : "skill";
      if (sinceJackpot >= jackpotAt) {
        kind = "jackpot";
        sinceJackpot = 0;
        jackpotAt = Math.round(rand(9, 14));
      }
      const logo = kind === "skill" ? pick(logos) : undefined;
      const label = kind === "skill" ? logo!.name : kind === "coffee" ? "Coffee" : kind === "jackpot" ? `Jackpot +${JACKPOT_POINTS}` : pick(BUGS);
      const el = chipEl(label, kind, logo);
      field.appendChild(el);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      // Anywhere along the top edge, but never right under the previous one
      const lo = w / 2 + 12;
      const hi = W - w / 2 - 12;
      let x = rand(lo, hi);
      for (let tries = 0; tries < 8 && lastX >= 0 && Math.abs(x - lastX) < W * 0.2; tries++) x = rand(lo, hi);
      lastX = x;
      ents.push({ el, x, y: -h, w, h, vy: speedFor(g.level, g.t) + rand(0, 40), kind, tilt: rand(-0.1, 0.1) });
    };

    const finish = () => {
      g.phase = "over";
      setNewBest(report(g.score));
      setPhase("over");
    };

    const take = (e: Ent) => {
      const bagTop = H - BAG_H - 8;
      const tone = (t: string, c: "good" | "bad" | "plain") => popAt(field, bag.x, bagTop - 24, t, c);
      if (e.kind === "skill") {
        g.combo++;
        const m = multFor(g.combo);
        g.score += m;
        g.caught++;
        tone(m > 1 ? `+${m}  x${m}` : "+1", m > 1 ? "good" : "plain");
        const lvl = levelFor(g.caught);
        if (lvl > g.level) {
          g.level = lvl;
          popAt(field, W / 2, H * 0.35, `Level ${lvl}: faster!`, "good");
        }
      } else if (e.kind === "jackpot") {
        g.score += JACKPOT_POINTS;
        tone(`JACKPOT +${JACKPOT_POINTS}`, "good");
      } else if (e.kind === "coffee") {
        if (g.lives < LIVES) {
          g.lives++;
          tone("+1 life", "good");
        } else {
          g.score += 5;
          tone("+5", "good");
        }
      } else {
        g.lives--;
        g.combo = 0;
        tone("Bug! -1 life", "bad");
        shake(frame);
      }
      sync();
      // Gulp: the chip shrinks into the bag
      const dx = bag.x - e.x;
      e.el.animate(
        [{ transform: e.el.style.transform, opacity: 1 }, { transform: `${e.el.style.transform} translate(${dx * 0.2}px, 22px) scale(0.3)`, opacity: 0 }],
        { duration: 170, easing: "ease-in" },
      ).onfinish = () => e.el.remove();
      bagNode.animate([{ scale: "1 1" }, { scale: e.kind === "bug" ? "0.92 1.08" : "1.1 0.92" }, { scale: "1 1" }], { duration: 220 });
      if (g.lives <= 0) finish();
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;

      // Bag follows the pointer (or keys), with a little lean into the move
      if (keys.left) bag.target -= 560 * dt;
      if (keys.right) bag.target += 560 * dt;
      const bw = bagW();
      bag.target = clamp(bag.target, bw / 2 + 6, W - bw / 2 - 6);
      const prev = bag.x;
      bag.x += (bag.target - bag.x) * (1 - Math.pow(0.0002, dt));
      bag.tilt += (clamp((bag.x - prev) * 0.05, -0.22, 0.22) - bag.tilt) * 0.3;
      bagNode.style.transform = `translate3d(${bag.x - bw / 2}px, 0, 0) rotate(${bag.tilt}rad)`;

      if (g.phase !== "playing") return;
      g.t += dt;
      g.spawnIn -= dt;
      if (g.spawnIn <= 0) {
        spawn();
        g.spawnIn = Math.max(0.3, 0.95 - (g.level - 1) * 0.06) * rand(0.8, 1.2);
      }

      const bagTop = H - BAG_H - 8;
      for (let i = ents.length - 1; i >= 0; i--) {
        const e = ents[i];
        e.y += e.vy * dt;
        const rx = e.x; // straight down, no sway
        e.el.style.transform = `translate3d(${rx - e.w / 2}px, ${e.y - e.h / 2}px, 0) rotate(${e.tilt}rad)`;
        e.el.style.opacity = "1";
        if (e.y + e.h / 2 >= bagTop + 6 && e.y - e.h / 2 <= bagTop + 44 && Math.abs(rx - bag.x) < bw / 2 - 2 + e.w * 0.18) {
          ents.splice(i, 1);
          e.x = rx;
          take(e);
          if (g.phase !== "playing") break;
        } else if (e.y - e.h / 2 > H) {
          ents.splice(i, 1);
          e.el.remove();
          if (e.kind === "jackpot") {
            popAt(field, clamp(e.x, 50, W - 50), H - 30, "Jackpot got away", "plain");
          } else if (e.kind === "skill") {
            const lost = Math.min(g.score, MISS_PENALTY);
            g.score -= lost;
            g.combo = 0;
            popAt(field, clamp(e.x, 40, W - 40), H - 30, lost > 0 ? `Missed -${lost}` : "Missed", "bad");
            sync();
          }
        }
      }
    };

    api.current.start = () => {
      clearEnts();
      Object.assign(g, { phase: "playing", t: 0, spawnIn: 0.5, score: 0, combo: 0, lives: LIVES, caught: 0, level: 1 });
      lastX = -1;
      sync();
      setNewBest(false);
      setPhase("playing");
      frame.focus({ preventScroll: true });
    };

    const rectX = (e: PointerEvent) => e.clientX - frame.getBoundingClientRect().left;
    const onPointer = (e: PointerEvent) => {
      bag.target = rectX(e);
    };
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.left = down;
      else if (e.key === "ArrowRight" || e.key === "d") keys.right = down;
      else return;
      if (g.phase === "playing") e.preventDefault();
    };
    const kd = onKey(true);
    const ku = onKey(false);
    frame.addEventListener("pointermove", onPointer);
    frame.addEventListener("pointerdown", onPointer);
    frame.addEventListener("keydown", kd);
    frame.addEventListener("keyup", ku);
    frame.addEventListener("blur", () => {
      keys.left = keys.right = false;
    });

    layout();
    bag.x = bag.target = W / 2;
    const ro = new ResizeObserver(layout);
    ro.observe(field);
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.2 });
    io.observe(frame);
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      frame.removeEventListener("pointermove", onPointer);
      frame.removeEventListener("pointerdown", onPointer);
      frame.removeEventListener("keydown", kd);
      frame.removeEventListener("keyup", ku);
      clearEnts();
    };
  }, []);

  const playing = phase === "playing";
  const mult = multFor(stats.combo);

  return (
    <div
      ref={outer}
      role="group"
      tabIndex={0}
      aria-label="Mini game: catch the falling skills in the backpack. Use the mouse, your finger or the arrow keys."
      className={cn(frameClass, "outline-none focus-visible:ring-2 focus-visible:ring-accent")}
      style={{ ...dotsStyle, touchAction: "pan-y" }}
    >
      <div ref={area} aria-hidden className="absolute inset-0 z-10 overflow-hidden">
        <div ref={bagEl} className="absolute left-0 top-0 will-change-transform" style={{ transformOrigin: "50% 100%" }}>
          <span className="absolute inset-x-2 -top-2.5 h-5 rounded-full border-[2.5px] border-ink bg-ink/45" />
          <div className="absolute inset-0 rounded-b-[18px] rounded-t-[10px] border-[2.5px] border-ink bg-pine shadow-[3px_3px_0_hsl(var(--ink))]">
            <span className="absolute inset-x-3 bottom-2.5 grid h-7 place-items-center rounded-md border-2 border-ink bg-accent font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-foreground">
              Pack
            </span>
          </div>
        </div>
      </div>

      {playing && (
        <div className="absolute left-4 top-4 z-30 flex flex-wrap gap-2">
          <StatPill k="Score" v={stats.score} />
          <StatPill k="Level" v={stats.level} />
          <StatPill k="Combo" v={`x${mult}`} tone={mult > 1 ? "accent" : undefined} />
          <Hearts lives={stats.lives} max={LIVES} />
          <StatPill k="Best" v={Math.max(best, stats.score)} />
        </div>
      )}

      {phase === "idle" && (
        <StartCard
          title={
            <>
              Catch the <i className="heading-accent">gear</i>
            </>
          }
          text="Slide the pack to catch falling skills. Streaks multiply your points and gold jackpots are worth +10. A miss costs just 1. It speeds up as you go. Dodge the bugs, grab coffee for a life."
          hint="Mouse, finger or arrow keys"
          best={best}
          cta="Start"
          onStart={() => api.current.start()}
        />
      )}
      {phase === "over" && <OverCard rank={rankFor(stats.score)} score={stats.score} line={`${stats.caught} skills caught`} best={best} newBest={newBest} onAgain={() => api.current.start()} />}
      <p className="sr-only" aria-live="polite">
        {phase === "over" ? `Game over. You scored ${stats.score} points and caught ${stats.caught} skills. Rank: ${rankFor(stats.score)}.` : ""}
      </p>
    </div>
  );
}
