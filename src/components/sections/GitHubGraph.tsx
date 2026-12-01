import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { links } from "@/data/links";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";

interface Day {
  date: string;
  count: number;
  level: number;
}

type Status = "loading" | "ready" | "error";

const API = `https://github-contributions-api.jogruber.de/v4/${links.githubUser}?y=last`;
// Literal class names so Tailwind's scanner keeps them.
const HEAT = ["heat-0", "heat-1", "heat-2", "heat-3", "heat-4"] as const;
const MIN_CELL = 12; // px: below this the graph scrolls horizontally
const GAP = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Deterministic decorative pattern used when the API fails. It carries no real data. */
const fallbackDays = (): Day[] =>
  Array.from({ length: 53 * 7 }, (_, i) => {
    const col = Math.floor(i / 7);
    const row = i % 7;
    const wave = Math.sin(col * 0.55) + Math.cos(row * 1.3 + col * 0.21);
    const level = Math.max(0, Math.min(4, Math.round((wave + 2) * 1.05) - 2));
    return { date: "", count: 0, level };
  });

const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function GitHubGraph() {
  const root = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [days, setDays] = useState<Day[]>([]);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;
    let timedOut = false;
    const timeout = window.setTimeout(() => {
      timedOut = true;
      ctrl.abort();
    }, 9000);

    fetch(API, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: { contributions?: Day[] }) => {
        if (cancelled) return;
        if (!json.contributions?.length) throw new Error("empty");
        setDays(json.contributions);
        setStatus("ready");
      })
      .catch(() => {
        // An abort caused by unmounting is not a failure
        if (!cancelled || timedOut) setStatus("error");
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      ctrl.abort();
    };
  }, []);

  const cells = useMemo(() => {
    if (status === "loading") return Array.from({ length: 53 * 7 }, (): Day | null => null);
    if (status === "error") return fallbackDays();
    // Pad the first week so rows line up with weekdays (Sunday first)
    const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    return [...Array.from({ length: offset }, (): Day | null => null), ...days];
  }, [status, days]);

  const weeks = Math.ceil(cells.length / 7);
  const total = useMemo(() => (status === "ready" ? days.reduce((s, d) => s + d.count, 0) : 0), [status, days]);

  const monthLabels = useMemo(() => {
    if (status !== "ready") return [];
    const out: { col: number; label: string }[] = [];
    let prev = -1;
    for (let c = 0; c < weeks; c++) {
      const d = cells.slice(c * 7, c * 7 + 7).find(Boolean);
      if (!d) continue;
      const m = new Date(d.date + "T00:00:00Z").getUTCMonth();
      if (m !== prev) {
        out.push({ col: c, label: MONTHS[m] });
        prev = m;
      }
    }
    // The first (partial) month can sit right next to the second: drop it if they'd collide
    if (out.length > 1 && out[1].col - out[0].col < 3) out.shift();
    return out;
  }, [cells, weeks, status]);

  // Diagonal wave once the real (or fallback) grid is rendered
  useGsapContext(() => {
    if (status === "loading") return;
    const grid = gsap.utils.toArray<HTMLElement>("[data-cell]", root.current);
    if (prefersReducedMotion()) {
      gsap.from(grid, { opacity: 0, duration: 0.6, scrollTrigger: { trigger: "[data-grid]", start: "top 90%", once: true } });
      return;
    }
    gsap.from(grid, {
      scale: 0,
      opacity: 0,
      duration: 0.5,
      ease: "back.out(2)",
      // DOM order is column-major (week by week), so the grid is [weeks, 7] to get a diagonal wave
      stagger: { amount: 1.4, grid: [weeks, 7], from: "start" },
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: "[data-grid]", start: "top 88%", once: true },
    });
    // Show the most recent weeks first on small screens
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, root, [status]);

  const onOver = (e: PointerEvent<HTMLDivElement>) => {
    if (status !== "ready") return;
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-date]");
    if (!el) return setTip(null);
    const r = el.getBoundingClientRect();
    const n = Number(el.dataset.count);
    setTip({ x: r.left + r.width / 2, y: r.top, text: `${n} contribution${n === 1 ? "" : "s"} on ${formatDate(el.dataset.date!)}` });
  };

  return (
    <section ref={root} id="github" aria-labelledby="github-title" className="section-pad relative -mb-40">
      <div className="wrap">
        <Reveal>
          <Eyebrow>04 / GitHub</Eyebrow>
        </Reveal>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <SplitHeading id="github-title" className="text-title text-foreground">
            Footprints on <em className="heading-accent">GitHub</em>
          </SplitHeading>
          <a
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border-[1.5px] border-foreground bg-elevated px-5 py-3 text-[14px] font-semibold text-foreground shadow-btn transition-[translate,box-shadow] hover:shadow-btn-lg hover:[translate:-2px_-2px] active:shadow-none active:[translate:3px_3px]"
          >
            View on GitHub
            <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>

        <Reveal className="card-surface mt-12 p-5 md:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <p className="label tnum" aria-live="polite">
              {status === "ready" && `${total.toLocaleString("en-US")} contributions in the last 12 months`}
              {status === "loading" && "Loading contributions…"}
              {status === "error" && "Live data unavailable. The pattern below is decorative."}
            </p>
            <p className="label">@{links.githubUser}</p>
          </div>

          <div ref={scroller} className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-2">
            <div
              className="relative pt-6"
              style={{ minWidth: weeks * (MIN_CELL + GAP) - GAP }}
              role="img"
              aria-label={status === "ready" ? `GitHub contribution graph: ${total} contributions in the last 12 months` : "GitHub contribution graph"}
            >
              {monthLabels.map((m) => (
                <span key={m.col} aria-hidden className="label absolute top-0" style={{ left: `${(m.col / weeks) * 100}%` }}>
                  {m.label}
                </span>
              ))}
              <div
                data-grid
                onPointerOver={onOver}
                onPointerLeave={() => setTip(null)}
                className="grid"
                style={{ gridTemplateRows: "repeat(7, auto)", gridAutoFlow: "column", gridAutoColumns: `minmax(${MIN_CELL}px, 1fr)`, gap: GAP }}
              >
                {cells.map((d, i) =>
                  d ? (
                    <span
                      key={i}
                      data-cell
                      {...(status === "ready" ? { "data-date": d.date, "data-count": d.count } : {})}
                      className={`${HEAT[d.level]} aspect-square rounded-full transition-transform duration-150 hover:scale-125`}
                    />
                  ) : (
                    <span key={i} className={status === "loading" ? "heat-0 aspect-square animate-pulse rounded-full" : "aspect-square"} style={status === "loading" ? { animationDelay: `${(Math.floor(i / 7) % 12) * 80}ms` } : undefined} />
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2" aria-hidden>
            <span className="label">Less</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className={`${HEAT[l]} size-3 rounded-full`} />
            ))}
            <span className="label">More</span>
          </div>
        </Reveal>
      </div>

      <AnimatePresence>
        {tip && (
          <motion.div
            key="tip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            style={{ left: tip.x, top: tip.y - 10 }}
            className="pointer-events-none fixed z-[120] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-border-strong bg-elevated px-3 py-1.5 text-[12px] font-medium text-foreground [box-shadow:var(--card-shadow-hover)]"
          >
            {tip.text}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
