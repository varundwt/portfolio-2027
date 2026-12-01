import { Fragment, useRef } from "react";
import { gsap, SplitText } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { aboutParagraphs, aboutWinks, profile, type Segment } from "@/data/profile";
import { DashedWord } from "@/components/ui/DashedWord";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";

/** Turns data segments into text, highlighter-marked words and dashed winking words. */
function renderSegments(segments: Segment[]) {
  return segments.map((seg, i) => {
    if (typeof seg === "string") return <Fragment key={i}>{seg}</Fragment>;
    if ("hl" in seg) {
      const inner = seg.wink ? <DashedWord wink={aboutWinks[seg.wink]}>{seg.hl}</DashedWord> : seg.hl;
      return <span key={i} className="hl">{inner}</span>;
    }
    return (
      <DashedWord key={i} wink={aboutWinks[seg.wink]}>
        {seg.text}
      </DashedWord>
    );
  });
}

// Margin labels for the follow-up paragraphs (taken from how each paragraph opens)
const NOTE_LABELS = ["Now", "Before", "Off duty"];

/** Hand-drawn postcard: a mountain, a flag and a book. */
function Doodle() {
  return (
    <div className="relative mx-auto w-full max-w-[300px] rotate-[2.5deg] rounded-md border-[1.5px] border-foreground bg-elevated p-4 shadow-hard">
      <span className="tape -top-3 left-6 -rotate-6" aria-hidden />
      <svg viewBox="0 0 240 150" className="w-full text-foreground" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="196" cy="30" r="12" className="text-accent" fill="hsl(var(--accent))" stroke="currentColor" />
        <path d="M8 118 54 52l22 30 20-26 44 62" />
        <path d="M76 82l12 14 10-12" strokeWidth="1.6" />
        <path d="M54 52V30l20 7-20 7" fill="hsl(var(--accent))" />
        <path d="M118 130c14-10 28-10 44 0 16-10 30-10 44 0v-16c-14-10-28-10-44 0-16-10-30-10-44 0z" fill="hsl(var(--mustard))" />
        <path d="M162 130V114" />
        <path d="M6 138h228" strokeDasharray="2 7" strokeWidth="2" />
      </svg>
      <p className="label mt-2 flex items-center justify-between !text-[10px]">
        <span>Off duty</span>
        <span>Trail + books</span>
      </p>
    </div>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  const lead = useRef<HTMLParagraphElement>(null);

  useGsapContext(() => {
    const el = root.current!;
    const hls = gsap.utils.toArray<HTMLElement>(".hl", el);

    if (prefersReducedMotion()) {
      gsap.set(hls, { "--hl-progress": "100%" });
      return;
    }

    // Paragraph 1: word-by-word opacity 0.15 to 1, scrubbed by scroll
    const p = lead.current!;
    SplitText.create(p, {
      type: "words",
      wordsClass: "split-word",
      ignore: "[data-nosplit]",
      autoSplit: true,
      onSplit: () => {
        const targets = gsap.utils.toArray<HTMLElement>(".split-word, [data-nosplit]", p);
        return gsap.fromTo(
          targets,
          { opacity: 0.15 },
          { opacity: 1, ease: "none", stagger: 0.12, scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 50%", scrub: true } },
        );
      },
    });

    // Marker lines sweep in as each paragraph arrives
    hls.forEach((h) => {
      const para = h.closest("p")!;
      gsap.to(h, {
        "--hl-progress": "100%",
        duration: 0.9,
        ease: "power3.inOut",
        scrollTrigger: { trigger: para, start: para === p ? "bottom 70%" : "top 70%", once: true },
      });
    });
  }, root);

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="wrap">
        <Reveal>
          <Eyebrow>01 / About</Eyebrow>
        </Reveal>
        <SplitHeading id="about-title" className="mt-6 max-w-[16ch] text-title text-foreground">
          A bit about <em className="heading-accent">me</em>
        </SplitHeading>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <p ref={lead} className="font-display text-[clamp(1.5rem,2.9vw,2.5rem)] leading-[1.25] tracking-[-0.02em] text-secondary [font-variation-settings:'SOFT'_50,'WONK'_0]">
              {renderSegments(aboutParagraphs[0])}
            </p>

            <div className="mt-14 hidden border-t-[1.5px] border-foreground/80 md:block">
              {aboutParagraphs.slice(1).map((segs, i) => (
                <Reveal key={i} className="grid gap-3 border-b-2 border-dotted border-foreground/35 py-7 md:grid-cols-[130px_1fr] md:gap-8">
                  <span className="label flex items-center gap-2 pt-1 text-foreground">
                    <span aria-hidden className="size-1.5 rotate-45 bg-accent" />
                    {NOTE_LABELS[i]}
                  </span>
                  <p className="max-w-[66ch] text-secondary md:text-[16px]">{renderSegments(segs)}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <aside aria-label="Quick facts" className="lg:col-span-4">
            <Reveal className="space-y-12 lg:sticky lg:top-32">
              <div className="relative rotate-[-1.2deg] rounded-md border-[1.5px] border-foreground bg-elevated p-6 pt-8 shadow-hard">
                <span className="tape -top-3 right-8 rotate-3" aria-hidden />
                <span aria-hidden className="absolute left-5 top-3 size-3 rounded-full border-[1.5px] border-foreground bg-background" />
                <h3 className="label mb-4 !pl-7 text-foreground">Quick facts</h3>
                <dl className="divide-y-2 divide-dotted divide-foreground/30">
                  {profile.quickFacts.map((f) => (
                    <div key={f.label} className="grid grid-cols-[96px_1fr] gap-4 py-3.5">
                      <dt className="label pt-0.5">{f.label}</dt>
                      <dd className="text-[15px] font-medium text-foreground">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="hidden md:block">
                <Doodle />
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}
