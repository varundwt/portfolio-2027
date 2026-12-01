import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { logoUrl, type Logo } from "@/data/skills";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CtaButton } from "@/components/ui/CtaButton";
import { cn, pad } from "@/lib/utils";

/** Die-cut sticker. Always paper + ink, so logos stay legible in both themes. */
function Sticker({ logo }: { logo: Logo }) {
  const url = logoUrl(logo);
  const [failed, setFailed] = useState(false);
  return (
    <>
      {url && !failed && (
        <img src={url} alt="" width={20} height={20} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className="size-5 object-contain" />
      )}
      {logo.name}
    </>
  );
}

const chipClass =
  "pointer-events-none inline-flex select-none items-center gap-2.5 whitespace-nowrap rounded-full border-[1.5px] border-ink bg-paper px-4 py-2.5 text-[14px] font-semibold leading-none text-ink shadow-[2px_2px_0_hsl(var(--ink))]";

// ── Game rules ──────────────────────────────────────────────────────────────
const ROUND_SECONDS = 45;
const CLEAN_BONUS = 2; // a clean throw is worth 1 (packed) + 2 = 3
const BEST_KEY = "pack-the-bag-best";

const RANKS = [
  { min: 0, name: "Day-tripper" },
  { min: 10, name: "Weekend hiker" },
  { min: 20, name: "Trail regular" },
  { min: 32, name: "Seasoned sherpa" },
  { min: 46, name: "Summit legend" },
];
const rankFor = (score: number) => [...RANKS].reverse().find((r) => score >= r.min)!.name;

type Phase = "idle" | "playing" | "over";
interface Geo { x: number; y: number; w: number; h: number }
interface Pop { id: number; x: number; y: number; text: string; clean: boolean }
interface Item { body: Matter.Body; el: HTMLSpanElement; w: number; h: number; touchedFloor: boolean; inBag: boolean }

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

/**
 * "Pack the bag": a pit of tech stickers on real physics (matter-js). Drag them, throw them, and for 45 seconds
 * try to land as many as you can in the backpack. A clean throw (never touching the floor after you let go)
 * scores triple. Desktop pointers only; touch gets the plain pile so page scroll is never hijacked, and
 * reduced motion gets a static spread. The full skills list lives in the checklist below, so the physics layer is aria-hidden.
 */
export function StickerPit({ logos, className }: { logos: Logo[]; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const chips = useRef<Array<HTMLSpanElement | null>>([]);
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);
  const list = narrow ? logos.slice(0, 20) : logos;

  const [phase, setPhase] = useState<Phase>("idle");
  const [stats, setStats] = useState({ packed: 0, score: 0, left: ROUND_SECONDS });
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const bagControls = useAnimationControls();
  const api = useRef<{ start: () => void; free: () => void }>({ start: () => {}, free: () => {} });

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const el = host.current!;
    const { Engine, Bodies, Body, Composite, Events, Mouse, MouseConstraint } = Matter;

    let engine: Matter.Engine | null = null;
    let items: Item[] = [];
    let raf = 0;
    let last = 0;
    let visible = false;
    let started = false;
    let resizeTimer = 0;
    let popId = 0;

    // Game state lives in plain variables (read every frame); React only gets changes for the HUD
    const game = { phase: "idle" as Phase, left: ROUND_SECONDS, bonus: 0 };
    let bag: (Geo & { x0: number; x1: number; rim: number }) | null = null;
    let shown = { packed: -1, score: -1, secs: -1 };

    const teardown = () => {
      cancelAnimationFrame(raf);
      if (engine) {
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      }
      engine = null;
      items = [];
      bag = null;
    };

    const setPhaseBoth = (p: Phase) => {
      game.phase = p;
      setPhase(p);
    };

    const spawnX = (w: number, W: number) => 20 + w / 2 + Math.random() * Math.max(10, (bag ? bag.x : W) - w - 60);

    const build = () => {
      teardown();
      const W = el.clientWidth;
      const H = el.clientHeight;
      engine = Engine.create({ enableSleeping: false, gravity: { x: 0, y: 1.7, scale: 0.001 } });
      const t = 120;
      const floor = Bodies.rectangle(W / 2, H + t / 2 - 2, W + 400, t, { isStatic: true });
      Composite.add(engine.world, [
        floor,
        Bodies.rectangle(-t / 2 + 2, -600, t, H + 2400, { isStatic: true }),
        Bodies.rectangle(W + t / 2 - 2, -600, t, H + 2400, { isStatic: true }),
      ]);

      // The backpack: two walls standing on the floor, on the right-hand side
      if (fine) {
        const bw = Math.min(300, Math.max(190, Math.round(W * 0.27)));
        const bh = Math.round(H * 0.52);
        const wall = 18;
        const x = W - bw - 14;
        Composite.add(engine.world, [
          Bodies.rectangle(x + wall / 2, H - bh / 2, wall, bh, { isStatic: true }),
          Bodies.rectangle(x + bw - wall / 2, H - bh / 2, wall, bh, { isStatic: true }),
        ]);
        bag = { x, y: H - bh, w: bw, h: bh, x0: x + wall + 6, x1: x + bw - wall - 6, rim: H - bh + 16 };
        setGeo({ x, y: H - bh, w: bw, h: bh });
      } else {
        bag = null;
        setGeo(null);
      }

      items = chips.current.filter((c): c is HTMLSpanElement => !!c).map((chip, i) => {
        const w = chip.offsetWidth;
        const h = chip.offsetHeight;
        const body = Bodies.rectangle(spawnX(w, W), -80 - i * 46, w, h, {
          chamfer: { radius: h / 2 },
          restitution: 0.3,
          friction: 0.6,
          frictionAir: 0.012,
          angle: (Math.random() - 0.5) * 1.3,
          density: 0.002,
        });
        chip.style.opacity = "1";
        return { body, el: chip, w, h, touchedFloor: true, inBag: false };
      });
      Composite.add(engine.world, items.map((i) => i.body));
      const byBody = new Map(items.map((i) => [i.body, i]));

      // "Clean throw" tracking: grabbing a sticker clears the flag, touching the floor sets it again
      Events.on(engine, "collisionStart", (ev: Matter.IEventCollision<Matter.Engine>) => {
        for (const p of ev.pairs) {
          if (p.bodyA === floor) { const it = byBody.get(p.bodyB); if (it) it.touchedFloor = true; }
          else if (p.bodyB === floor) { const it = byBody.get(p.bodyA); if (it) it.touchedFloor = true; }
        }
      });

      if (fine) {
        const mouse = Mouse.create(el);
        // Matter hijacks the wheel; give scrolling back to the page
        const m = mouse as unknown as { mousewheel: EventListener; element: HTMLElement };
        m.element.removeEventListener("mousewheel", m.mousewheel);
        m.element.removeEventListener("DOMMouseScroll", m.mousewheel);
        m.element.removeEventListener("wheel", m.mousewheel);
        const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.22, damping: 0.1, render: { visible: false } } });
        Events.on(mc, "startdrag", (e: unknown) => {
          const it = byBody.get((e as { body: Matter.Body }).body);
          if (it) it.touchedFloor = false;
        });
        Composite.add(engine.world, mc);
      }

      game.phase = "idle";
      game.left = ROUND_SECONDS;
      game.bonus = 0;
      shown = { packed: -1, score: -1, secs: -1 };
      setPhase("idle");
      setNewBest(false);

      last = performance.now();
      loop(last);
    };

    const pop = (text: string, clean: boolean) => {
      if (!bag) return;
      const id = ++popId;
      const x = bag.x + bag.w / 2 + (Math.random() - 0.5) * 60;
      setPops((p) => [...p.slice(-5), { id, x, y: bag!.y - 6, text, clean }]);
      bagControls.start({ scale: [1, 1.045, 1], transition: { duration: 0.28 } }).catch(() => {});
    };

    const finish = () => {
      const score = shown.score < 0 ? 0 : shown.score;
      const prev = readBest();
      if (score > prev) {
        try { localStorage.setItem(BEST_KEY, String(score)); } catch { /* private mode */ }
        setBest(score);
        setNewBest(score > 0);
      }
      setStats((s) => ({ ...s, left: 0 }));
      setPhaseBoth("over");
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!engine || !visible) {
        last = now;
        return;
      }
      const raw = Math.min(100, now - last);
      const dt = Math.min(1000 / 60, raw);
      last = now;
      Engine.update(engine, dt);

      let packed = 0;
      for (const it of items) {
        const { x, y } = it.body.position;
        it.el.style.transform = `translate3d(${x - it.w / 2}px, ${y - it.h / 2}px, 0) rotate(${it.body.angle}rad)`;

        if (bag) {
          const inside = x > bag.x0 && x < bag.x1 && y > bag.rim && y < bag.y + bag.h + 4;
          if (inside && !it.inBag) {
            it.inBag = true;
            if (game.phase === "playing") {
              if (!it.touchedFloor) {
                game.bonus += CLEAN_BONUS;
                pop(`Clean +${1 + CLEAN_BONUS}`, true);
              } else {
                pop("+1", false);
              }
            }
          } else if (!inside && it.inBag) {
            it.inBag = false;
          }
          if (it.inBag) packed++;
        }
      }

      if (game.phase === "playing") {
        game.left -= raw / 1000;
        const score = packed + game.bonus;
        const secs = Math.max(0, Math.ceil(game.left));
        if (packed !== shown.packed || score !== shown.score || secs !== shown.secs) {
          shown = { packed, score, secs };
          setStats({ packed, score, left: Math.max(0, game.left) });
        }
        if (game.left <= 0) finish();
      }
    };

    api.current.start = () => {
      if (!engine || !bag) return;
      const W = el.clientWidth;
      items.forEach((it, i) => {
        Body.setPosition(it.body, { x: spawnX(it.w, W), y: -80 - i * 46 });
        Body.setVelocity(it.body, { x: 0, y: 0 });
        Body.setAngularVelocity(it.body, 0);
        Body.setAngle(it.body, (Math.random() - 0.5) * 1.3);
        it.touchedFloor = true;
        it.inBag = false;
      });
      game.left = ROUND_SECONDS;
      game.bonus = 0;
      shown = { packed: 0, score: 0, secs: ROUND_SECONDS };
      setStats({ packed: 0, score: 0, left: ROUND_SECONDS });
      setPops([]);
      setNewBest(false);
      setPhaseBoth("playing");
    };
    api.current.free = () => {
      game.bonus = 0;
      shown = { packed: -1, score: -1, secs: -1 };
      setPhaseBoth("idle");
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !started) {
          started = true;
          build();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);

    const ro = new ResizeObserver(() => {
      if (!started) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 350);
    });
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      teardown();
    };
  }, [reduced, fine, list.length]);

  if (reduced) {
    return (
      <div aria-hidden className={cn("flex flex-wrap gap-2.5 rounded-2xl border-[1.5px] border-foreground bg-elevated p-6", className)}>
        {list.map((l) => (
          <span key={l.name} className={cn(chipClass, "!shadow-none")}>
            <Sticker logo={l} />
          </span>
        ))}
      </div>
    );
  }

  const playing = phase === "playing";
  const over = phase === "over";

  return (
    <div
      role="group"
      aria-label={fine ? "Mini game: pack the bag with tech stickers" : "Pile of tech stickers"}
      className={cn("relative h-[560px] overflow-hidden rounded-2xl border-[1.5px] border-foreground bg-elevated shadow-hard md:h-[500px]", className)}
      style={{
        backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.16) 1.2px, transparent 1.2px)",
        backgroundSize: "22px 22px",
      }}
    >
      {/* Backpack: body behind the stickers, front pocket over them so they look packed inside */}
      {geo && (
        <motion.div aria-hidden animate={bagControls} style={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h, transformOrigin: "50% 100%" }} className="pointer-events-none absolute z-0">
          <span className="absolute -top-5 left-1/2 h-9 w-20 -translate-x-1/2 rounded-t-full border-[2.5px] border-b-0 border-ink" />
          <div className="absolute inset-0 rounded-t-[26px] rounded-b-[10px] border-[2.5px] border-ink bg-pine shadow-[3px_3px_0_hsl(var(--ink))]">
            <div className="absolute inset-x-[16px] bottom-0 top-[14px] rounded-t-xl bg-ink/35" />
          </div>
        </motion.div>
      )}

      <div
        ref={host}
        aria-hidden
        data-cursor={fine ? "drag" : undefined}
        className="absolute inset-0 z-10"
        style={{ touchAction: "pan-y" }}
      >
        {list.map((l, i) => (
          <span
            key={l.name}
            ref={(n) => {
              chips.current[i] = n;
            }}
            className={cn(chipClass, "absolute left-0 top-0 opacity-0 will-change-transform")}
            style={{ pointerEvents: "none" }}
          >
            <Sticker logo={l} />
          </span>
        ))}
      </div>

      {geo && (
        <div
          aria-hidden
          style={{ left: geo.x + 10, width: geo.w - 20, height: Math.round(geo.h * 0.3) }}
          className="pointer-events-none absolute bottom-0 z-20 flex flex-col items-center justify-center rounded-t-[18px] rounded-b-[8px] border-[2.5px] border-b-0 border-ink bg-accent text-accent-foreground"
        >
          <span className="absolute inset-x-4 top-2.5 border-t-2 border-dashed border-current opacity-50" />
          <span className="label !text-inherit opacity-80">{playing || over ? "Packed" : "The pack"}</span>
          <span className="tnum font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-none">{playing || over ? pad(stats.packed) : "00"}</span>
        </div>
      )}

      {/* Floating score pops above the bag */}
      <AnimatePresence>
        {pops.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden
            initial={{ opacity: 1, y: 0, scale: 0.8 }}
            animate={{ opacity: 0, y: -64, scale: p.clean ? 1.25 : 1 }}
            transition={{ duration: 0.95, ease: "easeOut" }}
            onAnimationComplete={() => setPops((cur) => cur.filter((q) => q.id !== p.id))}
            style={{ left: p.x, top: p.y }}
            className={cn(
              "pointer-events-none absolute z-30 -translate-x-1/2 whitespace-nowrap rounded-md border-[1.5px] border-ink px-2 py-0.5 font-mono text-[12px] font-semibold",
              p.clean ? "bg-accent text-accent-foreground" : "bg-paper text-ink",
            )}
          >
            {p.text}
          </motion.span>
        ))}
      </AnimatePresence>

      {/* HUD */}
      {fine ? (
        <>
          {playing && (
            <span
              aria-hidden
              className="absolute left-0 top-0 z-30 h-1.5 bg-accent transition-[width] duration-1000 ease-linear"
              style={{ width: `${(Math.max(0, stats.left - 1) / ROUND_SECONDS) * 100}%` }}
            />
          )}

          {phase === "idle" && (
            <div className="absolute left-4 top-4 z-30 max-w-[300px] rounded-xl border-[1.5px] border-foreground bg-background/90 p-4 shadow-btn backdrop-blur-sm">
              <p className="label flex items-center gap-2 text-foreground">
                <span className="size-1.5 rotate-45 bg-accent" />
                Mini game
              </p>
              <h4 className="mt-2 font-display text-[1.7rem] leading-none tracking-[-0.02em]">
                Pack the <i className="heading-accent">bag</i>
              </h4>
              <p className="mt-2 text-[13px] leading-snug text-secondary">
                Grab gear and throw it into the pack. {ROUND_SECONDS} seconds. Clean throws that never touch the floor score triple.
              </p>
              <div className="mt-3 flex items-center gap-3">
                <CtaButton className="!px-4 !py-2 !text-[13px]" onClick={() => api.current.start()}>
                  Start · {ROUND_SECONDS}s
                </CtaButton>
                {best > 0 && <span className="label tnum">Best {best}</span>}
              </div>
            </div>
          )}

          {playing && (
            <div className="absolute left-4 top-5 z-30 flex flex-wrap gap-2">
              {[
                ["Time", `0:${pad(Math.max(0, Math.ceil(stats.left)))}`],
                ["Score", String(stats.score)],
                ["Best", String(Math.max(best, stats.score))],
              ].map(([k, v]) => (
                <span key={k} className="label tnum inline-flex items-baseline gap-2 rounded-md border-[1.5px] border-foreground bg-background/90 px-2.5 py-1 text-foreground">
                  {k}
                  <b className="font-display text-[1.15rem] font-semibold leading-none tracking-normal">{v}</b>
                </span>
              ))}
            </div>
          )}

          {over && (
            <div className="absolute inset-0 z-40 grid place-items-center bg-background/55 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-[340px] rounded-2xl border-[1.5px] border-foreground bg-elevated p-6 text-center shadow-hard">
                <p className="label text-foreground">Time!</p>
                <p className="mt-2 font-display text-[2.4rem] leading-none tracking-[-0.03em]">
                  <i className="heading-accent">{rankFor(stats.score)}</i>
                </p>
                <p className="mt-4 flex items-baseline justify-center gap-2">
                  <span className="tnum font-display text-[3.4rem] leading-none">{stats.score}</span>
                  <span className="label">points</span>
                </p>
                <p className="label tnum mt-2">
                  {stats.packed} in the pack · Best {best}
                </p>
                {newBest && <p className="mt-3 inline-block -rotate-2 rounded-md border-[1.5px] border-ink bg-mustard px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink">New personal best</p>}
                <div className="mt-5 flex justify-center gap-2.5">
                  <CtaButton className="!px-4 !py-2 !text-[13px]" onClick={() => api.current.start()}>
                    Play again
                  </CtaButton>
                  <CtaButton variant="outline" className="!px-4 !py-2 !text-[13px]" onClick={() => api.current.free()}>
                    Free play
                  </CtaButton>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="label pointer-events-none absolute left-5 top-4 z-30 flex items-center gap-2 text-foreground">
          <span className="size-1.5 rotate-45 bg-accent" />
          The gear pile
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {over ? `Time. You scored ${stats.score} points and earned the rank ${rankFor(stats.score)}.` : ""}
      </p>
    </div>
  );
}
