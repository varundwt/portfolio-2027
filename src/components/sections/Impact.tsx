import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { countUp } from "@/lib/count";
import { useGsapMatchMedia } from "@/hooks/useGsapContext";
import { impact, type ImpactTile } from "@/data/impact";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn, pad } from "@/lib/utils";

// Every sign gets its own board colour and a slight lean, like they were nailed up by different hands.
const BOARDS = [
  { bg: "bg-accent text-accent-foreground", tilt: "-rotate-[1.6deg]", dir: "r" },
  { bg: "bg-mustard text-ink", tilt: "rotate-[1.2deg]", dir: "l" },
  { bg: "bg-pine text-paper", tilt: "-rotate-[0.8deg]", dir: "r" },
  { bg: "bg-elevated text-foreground", tilt: "rotate-[1.8deg]", dir: "l" },
  { bg: "bg-lake text-paper", tilt: "-rotate-[1.4deg]", dir: "r" },
  { bg: "bg-accent text-accent-foreground", tilt: "rotate-[0.9deg]", dir: "l" },
] as const;

function Sign({ tile, index }: { tile: ImpactTile; index: number }) {
  const board = BOARDS[index % BOARDS.length];
  const left = board.dir === "l";

  return (
    <div className="impact-tile group relative">
      {/* Post */}
      <span aria-hidden className="absolute bottom-[-38px] left-1/2 h-[46px] w-5 -translate-x-1/2 border-x-[1.5px] border-foreground bg-surface" />
      <span aria-hidden className="absolute bottom-[-40px] left-1/2 h-[3px] w-24 -translate-x-1/2 rounded-full bg-foreground/60" />

      <article
        data-tile
        className={cn(
          "sign-board relative size-full origin-[50%_100%] transition-transform duration-500 ease-out group-hover:rotate-0 group-hover:-translate-y-1",
          board.tilt,
          left && "sign-left",
        )}
      >
        <div className={cn("sign-fill flex size-full flex-col justify-between gap-5 p-5 md:p-6", board.bg, left ? "pl-[3rem] md:pl-[3.6rem]" : "pr-[3rem] md:pr-[3.6rem]")}>
          <div className="flex items-center justify-between">
            <span className="label tnum !text-inherit opacity-80">Sign {pad(index + 1)}</span>
            <span aria-hidden className="flex gap-1.5">
              <span className="size-2 rounded-full border border-current" />
              <span className="size-2 rounded-full border border-current" />
            </span>
          </div>

          <div>
            <p className="tnum flex items-baseline font-display text-[clamp(3.5rem,6vw,5.25rem)] leading-[0.85] tracking-[-0.05em] [font-variation-settings:'SOFT'_30,'WONK'_0,'opsz'_144]">
              <span data-count={tile.value}>{tile.value}</span>
              {tile.suffix && <span className="italic [font-variation-settings:'SOFT'_100,'WONK'_1]">{tile.suffix}</span>}
            </p>
            <p className="mt-3 max-w-[30ch] text-[14px] font-medium leading-snug !text-inherit">{tile.caption}</p>
          </div>
        </div>
      </article>
    </div>
  );
}

export function Impact() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useGsapMatchMedia((mm) => {
    const counters = () => gsap.utils.toArray<HTMLElement>("[data-count]", track.current);

    // Desktop: pinned horizontal walk along the trail with scrubbed progress
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);

      const scroll = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => bar.current && gsap.set(bar.current, { scaleX: self.progress }),
        },
      });

      counters().forEach((c) => {
        const tile = c.closest<HTMLElement>("[data-tile]")!;
        // Tiles already on screen count up when the panel arrives; the rest as they slide into view
        const visibleAtStart = tile.getBoundingClientRect().left < window.innerWidth * 0.8;
        countUp(c, Number(c.dataset.count), {
          scrollTrigger: visibleAtStart
            ? { trigger: pin.current, start: "top 60%", once: true }
            : { trigger: tile, containerAnimation: scroll, start: "left 80%", once: true },
        });
      });
    });

    // Mobile / tablet / reduced motion: vertical stack
    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      counters().forEach((c) =>
        countUp(c, Number(c.dataset.count), {
          scrollTrigger: { trigger: c.closest("[data-tile]"), start: "top 60%", once: true },
        }),
      );
      gsap.from("[data-tile]", {
        opacity: 0,
        y: 40,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: track.current, start: "top 85%", once: true },
      });
    });
  }, root);

  return (
    <section ref={root} id="impact" aria-labelledby="impact-title" className="relative">
      <div ref={pin} className="impact-pin">
        {/* Heading lives inside the pin so heading + signs are centred together in the viewport */}
        <div className="wrap w-full pb-12 pt-section motion-safe:lg:pb-20 motion-safe:lg:pt-0">
          <Reveal>
            <Eyebrow>05 / Impact</Eyebrow>
          </Reveal>
          <SplitHeading id="impact-title" className="mt-6 max-w-[22ch] text-title text-foreground">
            My work in <em className="heading-accent">numbers</em>
          </SplitHeading>
        </div>

        <div ref={track} className="impact-track relative will-change-transform" role="list" aria-label="Impact numbers">
          {/* The ground line the signs are planted on */}
          <span aria-hidden className="impact-ground pointer-events-none absolute inset-x-0 hidden border-t-2 border-dashed border-foreground/45 lg:block" />
          {impact.map((t, i) => (
            <div key={i} role="listitem" className="contents">
              <Sign tile={t} index={i} />
            </div>
          ))}
        </div>
        <div aria-hidden className="wrap mt-12 hidden w-full items-center gap-4 lg:motion-safe:flex">
          <span className="label">Follow the trail</span>
          <span className="relative h-0 flex-1 border-t-2 border-dotted border-foreground/40">
            <span ref={bar} className="absolute -top-px inset-x-0 h-[3px] origin-left scale-x-0 rounded-full bg-accent" />
          </span>
          <span className="label tnum">06</span>
        </div>
      </div>
    </section>
  );
}
