import { useEffect, useRef, useState } from "react";
import type { Logo } from "@/data/skills";
import { clamp, cn } from "@/lib/utils";
import { Hearts, OverCard, StartCard, StatPill, chipEl, dotsStyle, frameClass, pick, popAt, rand, shake, useBest, type ChipKind, type Phase } from "./shared";

const LIVES = 3;
const BUGS = ["undefined", "NaN", "!important", "z-index: 9999", "Merge conflict", "CORS error", "404", "Infinite loop", "Hydration error"];
const BOSSES = ["Memory leak", "Legacy CSS", "Prod is down"];
const RANKS = [
  { min: 0, name: "Bug bystander" },
  { min: 120, name: "Bug swatter" },
  { min: 320, name: "Bug hunter" },
  { min: 620, name: "Exterminator" },
  { min: 1000, name: "Bug whisperer" },
];
const rankFor = (s: number) => [...RANKS].reverse().find((r) => s >= r.min)!.name;
const multFor = (combo: number) => Math.min(4, 1 + Math.floor(combo / 4));

const COOLDOWN = 0.2; // seconds between shots
const SHOT_SPEED = 820;
const BARREL = 50;

interface Bug { el: HTMLSpanElement; x: number; y: number; w: number; h: number; vy: number; ph: number; hp: number; boss: boolean }
interface Shot { el: HTMLSpanElement; x: number; y: number; vx: number; vy: number; w: number; h: number; spin: number }

/**
 * Bug hunt: a cannon at the bottom fires your skills at bugs creeping down the screen.
 * Hold to keep firing. Hit streaks multiply points, bosses take three hits, and a bug that reaches the cannon costs a life.
 */
export function BugHunt({ logos }: { logos: Logo[] }) {
  const outer = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const cannon = useRef<HTMLDivElement>(null);
  const barrel = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stats, setStats] = useState({ score: 0, wave: 1, lives: LIVES, combo: 0, kills: 0, acc: 0 });
  const [newBest, setNewBest] = useState(false);
  const { best, report } = useBest("arcade-best-hunt");
  const api = useRef({ start: () => {} });

  useEffect(() => {
    const frame = outer.current!;
    const field = area.current!;
    const base = cannon.current!;
    const gun = barrel.current!;

    let W = field.clientWidth;
    let H = field.clientHeight;
    const pivot = () => ({ x: W / 2, y: H - 26 });
    const aim = { x: W / 2, y: 0, angle: 0 };
    const pointer = { down: false };

    const g = { phase: "idle" as Phase, t: 0, spawnIn: 0.8, cool: 0, score: 0, wave: 1, lives: LIVES, combo: 0, kills: 0, shots: 0, hits: 0 };
    let bugs: Bug[] = [];
    let shots: Shot[] = [];
    let raf = 0;
    let last = 0;
    let visible = false;

    const acc = () => (g.shots ? Math.round((g.hits / g.shots) * 100) : 0);
    const sync = () => setStats({ score: g.score, wave: g.wave, lives: g.lives, combo: g.combo, kills: g.kills, acc: acc() });
    const clearAll = () => {
      bugs.forEach((b) => b.el.remove());
      shots.forEach((s) => s.el.remove());
      bugs = [];
      shots = [];
    };
    const layout = () => {
      W = field.clientWidth;
      H = field.clientHeight;
      base.style.left = `${W / 2 - 44}px`;
      base.style.top = `${H - 52}px`;
    };

    const finish = () => {
      g.phase = "over";
      sync();
      setNewBest(report(g.score));
      setPhase("over");
    };

    const spawn = () => {
      const boss = g.wave >= 2 && Math.random() < 0.12 + g.wave * 0.01;
      const kind: ChipKind = boss ? "boss" : "bug";
      const el = chipEl(boss ? pick(BOSSES) : pick(BUGS), kind);
      field.appendChild(el);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const speed = Math.min(130, 34 + g.wave * 7 + rand(0, 14)) * (boss ? 0.6 : 1);
      bugs.push({ el, x: rand(w / 2 + 12, W - w / 2 - 12), y: -h, w, h, vy: speed, ph: rand(0, 6.28), hp: boss ? 3 : 1, boss });
    };

    const fire = () => {
      const p = pivot();
      const a = aim.angle;
      const logo = pick(logos);
      const el = chipEl(logo.name, "skill", logo);
      field.appendChild(el);
      const dx = Math.sin(a);
      const dy = -Math.cos(a);
      shots.push({ el, x: p.x + dx * BARREL, y: p.y + dy * BARREL, vx: dx * SHOT_SPEED, vy: dy * SHOT_SPEED, w: el.offsetWidth, h: el.offsetHeight, spin: rand(-6, 6) });
      g.shots++;
      gun.animate([{ translate: "0 0" }, { translate: "0 7px" }, { translate: "0 0" }], { duration: 120 });
    };

    const splat = (b: Bug) => {
      // Burst of crumbs plus a fading chip
      for (let i = 0; i < 7; i++) {
        const d = document.createElement("span");
        d.className = "pointer-events-none absolute left-0 top-0 size-2 rounded-full bg-ink";
        field.appendChild(d);
        const a = rand(0, 6.28);
        const r = rand(26, 70);
        d.animate(
          [
            { transform: `translate3d(${b.x}px, ${b.y}px, 0) scale(1)`, opacity: 1 },
            { transform: `translate3d(${b.x + Math.cos(a) * r}px, ${b.y + Math.sin(a) * r + 14}px, 0) scale(0.2)`, opacity: 0 },
          ],
          { duration: rand(380, 560), easing: "cubic-bezier(.2,.7,.3,1)" },
        ).onfinish = () => d.remove();
      }
      const t = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0)`;
      b.el.animate([{ transform: t, opacity: 1 }, { transform: `${t} scale(1.35)`, opacity: 0 }], { duration: 220, easing: "ease-out" }).onfinish = () => b.el.remove();
    };

    const hitBug = (b: Bug, s: Shot) => {
      g.hits++;
      b.hp--;
      s.el.remove();
      if (b.hp > 0) {
        b.el.animate([{ filter: "brightness(1)" }, { filter: "brightness(3)" }, { filter: "brightness(1)" }], { duration: 160 });
        popAt(field, b.x, b.y - 22, `${b.hp} left`, "plain");
        return;
      }
      g.combo++;
      const m = multFor(g.combo);
      const pts = (b.boss ? 30 : 10) * m;
      g.score += pts;
      g.kills++;
      popAt(field, b.x, b.y - 24, m > 1 ? `+${pts}  x${m}` : `+${pts}`, m > 1 || b.boss ? "good" : "plain");
      splat(b);
      if (g.kills % 8 === 0) {
        g.wave++;
        popAt(field, W / 2, H * 0.35, `Wave ${g.wave}`, "good");
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;

      // Cannon swings toward the pointer (limited so it can't shoot at its own feet)
      const p = pivot();
      const target = clamp(Math.atan2(aim.x - p.x, p.y - aim.y), -1.3, 1.3);
      aim.angle += (target - aim.angle) * (1 - Math.pow(0.0001, dt));
      gun.style.transform = `translateX(-50%) rotate(${aim.angle}rad)`;

      if (g.phase !== "playing") return;
      g.t += dt;
      g.cool -= dt;
      if (pointer.down && g.cool <= 0) {
        fire();
        g.cool = COOLDOWN;
      }
      g.spawnIn -= dt;
      if (g.spawnIn <= 0) {
        spawn();
        g.spawnIn = Math.max(0.5, 1.55 - g.wave * 0.1) * rand(0.8, 1.2);
      }

      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.el.style.transform = `translate3d(${s.x - s.w / 2}px, ${s.y - s.h / 2}px, 0) rotate(${s.spin * g.t}rad)`;
        s.el.style.opacity = "1";
        let used = false;
        for (const b of bugs) {
          if (b.hp > 0 && Math.abs(s.x - b.x) < b.w / 2 + 12 && Math.abs(s.y - b.y) < b.h / 2 + 12) {
            hitBug(b, s);
            used = true;
            break;
          }
        }
        if (used) {
          shots.splice(i, 1);
          bugs = bugs.filter((b) => b.hp > 0);
          sync();
        } else if (s.x < -60 || s.x > W + 60 || s.y < -60) {
          shots.splice(i, 1);
          s.el.remove();
          if (g.combo > 0) {
            g.combo = 0;
            sync();
          }
        }
      }

      for (let i = bugs.length - 1; i >= 0; i--) {
        const b = bugs[i];
        b.y += b.vy * dt;
        const x = b.x + Math.sin(b.y / 48 + b.ph) * 14;
        b.el.style.transform = `translate3d(${x - b.w / 2}px, ${b.y - b.h / 2}px, 0) rotate(${Math.sin(b.y / 70 + b.ph) * 0.12}rad)`;
        b.el.style.opacity = "1";
        if (b.y + b.h / 2 >= H - 16) {
          bugs.splice(i, 1);
          b.el.remove();
          g.lives--;
          g.combo = 0;
          popAt(field, clamp(x, 60, W - 60), H - 90, "Bug got through! -1 life", "bad");
          shake(frame);
          sync();
          if (g.lives <= 0) {
            finish();
            break;
          }
        }
      }
    };

    api.current.start = () => {
      clearAll();
      Object.assign(g, { phase: "playing", t: 0, spawnIn: 0.7, cool: 0, score: 0, wave: 1, lives: LIVES, combo: 0, kills: 0, shots: 0, hits: 0 });
      sync();
      setNewBest(false);
      setPhase("playing");
    };

    const point = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      aim.x = e.clientX - r.left;
      aim.y = e.clientY - r.top;
    };
    const down = (e: PointerEvent) => {
      point(e);
      // Only the play field shoots, so the start / game-over cards stay clickable
      if (e.target instanceof Node && field.contains(e.target)) pointer.down = true;
    };
    const up = () => (pointer.down = false);
    frame.addEventListener("pointermove", point);
    frame.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    layout();
    aim.x = W / 2;
    aim.y = H * 0.2;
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
      frame.removeEventListener("pointermove", point);
      frame.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      clearAll();
    };
  }, []);

  const playing = phase === "playing";
  const mult = multFor(stats.combo);

  return (
    <div
      ref={outer}
      role="group"
      aria-label="Mini game: bug hunt. Aim with the mouse or your finger and hold to fire skills at the bugs."
      className={cn(frameClass)}
      style={{ ...dotsStyle, touchAction: "pan-y" }}
    >
      <div ref={area} aria-hidden className="absolute inset-0 z-10 overflow-hidden">
        <div ref={cannon} className="pointer-events-none absolute left-0 top-0 h-[52px] w-[88px]">
          <span ref={barrel} className="absolute bottom-[26px] left-1/2 h-[50px] w-[18px] rounded-md border-[2.5px] border-ink bg-accent" style={{ transformOrigin: "50% 100%" }} />
          <div className="absolute bottom-0 inset-x-0 h-[36px] rounded-t-[30px] border-[2.5px] border-b-0 border-ink bg-pine shadow-[3px_0_0_hsl(var(--ink))]">
            <span className="absolute left-1/2 top-2 size-3 -translate-x-1/2 rounded-full border-2 border-ink bg-mustard" />
          </div>
        </div>
        {/* Danger line the bugs must not cross */}
        <span className="pointer-events-none absolute inset-x-0 bottom-[14px] border-t-2 border-dashed border-foreground/30" />
      </div>

      {playing && (
        <div className="absolute left-4 top-4 z-30 flex flex-wrap gap-2">
          <StatPill k="Score" v={stats.score} />
          <StatPill k="Wave" v={stats.wave} />
          <StatPill k="Streak" v={`x${mult}`} tone={mult > 1 ? "accent" : undefined} />
          <Hearts lives={stats.lives} max={LIVES} />
          <StatPill k="Best" v={Math.max(best, stats.score)} />
        </div>
      )}

      {phase === "idle" && (
        <StartCard
          title={
            <>
              Bug <i className="heading-accent">hunt</i>
            </>
          }
          text="Bugs are crawling down. Aim the cannon and fire your skills at them. Hit streaks multiply points, and bosses take three hits."
          hint="Move to aim · click, tap or hold to fire"
          best={best}
          cta="Start"
          onStart={() => api.current.start()}
        />
      )}
      {phase === "over" && <OverCard rank={rankFor(stats.score)} score={stats.score} line={`${stats.kills} bugs · ${stats.acc}% accuracy · wave ${stats.wave}`} best={best} newBest={newBest} onAgain={() => api.current.start()} />}
      <p className="sr-only" aria-live="polite">
        {phase === "over" ? `Game over. You scored ${stats.score} points, squashed ${stats.kills} bugs and reached wave ${stats.wave}. Rank: ${rankFor(stats.score)}.` : ""}
      </p>
    </div>
  );
}
