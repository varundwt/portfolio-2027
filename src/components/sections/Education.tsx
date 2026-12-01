import { useRef } from "react";
import { GraduationCap } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { countUp } from "@/lib/count";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { education } from "@/data/education";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";

export function Education() {
  const root = useRef<HTMLElement>(null);

  useGsapContext(() => {
    const reduced = prefersReducedMotion();
    gsap.utils.toArray<HTMLElement>("[data-edu]", root.current).forEach((card) => {
      const trigger = { trigger: card, start: "top 82%", once: true };
      // Border draws in around the card
      const rect = card.querySelector("[data-border]");
      if (rect && !reduced) {
        gsap.fromTo(rect, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", scrollTrigger: trigger });
      } else if (rect) {
        gsap.set(rect, { strokeDashoffset: 0 });
      }
      // Years count up
      card.querySelectorAll<HTMLElement>("[data-year]").forEach((y) => {
        const v = Number(y.dataset.year);
        countUp(y, v, { from: v - 30, duration: 1.8, scrollTrigger: trigger });
      });
    });
  }, root);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-pad relative max-md:!py-12">
      <div className="wrap">
        <Reveal>
          <Eyebrow>07 / Education</Eyebrow>
        </Reveal>
        <SplitHeading id="education-title" className="mt-6 text-title text-foreground">
          Where I <em className="heading-accent">studied</em>
        </SplitHeading>

        <Reveal stagger={0.12} className="mt-6 grid gap-2.5 md:mt-12 md:grid-cols-2 md:gap-5">
          {education.map((e) => (
            <article key={e.degree} data-edu className="card-surface relative flex flex-col justify-between gap-2 p-3.5 md:min-h-[220px] md:gap-6 md:p-7 md:odd:-rotate-[0.8deg] md:even:rotate-[0.8deg]">
              <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
                <rect data-border x="0.5" y="0.5" width="100%" height="100%" rx="12" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.5" pathLength={1} strokeDasharray={1} strokeDashoffset={1} />
              </svg>
              <div className="flex items-center justify-between gap-3">
                <p className="tnum label flex items-center gap-2 text-foreground">
                  <GraduationCap aria-hidden className="size-5 text-accent-text md:size-6" />
                  <span data-year={e.start}>{e.start}</span>
                  <span aria-hidden>–</span>
                  <span data-year={e.end}>{e.end}</span>
                </p>
                <span aria-hidden className="label -rotate-6 rounded-[5px] border-[1.5px] border-accent-text px-1.5 py-0.5 !text-[9px] text-accent-text opacity-80 md:-rotate-12 md:border-2 md:px-2 md:py-1 md:!text-[11px]">Certified</span>
              </div>
              <div>
                <h3 className="text-[clamp(1rem,2.1vw,1.6rem)] leading-[1.18] tracking-[-0.02em]">{e.degree}</h3>
                <p className="mt-1 text-[13px] text-secondary md:mt-2.5 md:text-[15px]">{e.institution}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
