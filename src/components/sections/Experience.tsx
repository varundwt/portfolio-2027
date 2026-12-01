import { useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { additionalExperience, experience } from "@/data/experience";
import { ClampText } from "@/components/ui/ClampText";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Pill } from "@/components/ui/Pill";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { cn } from "@/lib/utils";

export function Experience() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const reduced = useReducedMotion();

  useGsapContext(() => {
    const ol = list.current!;
    const items = gsap.utils.toArray<HTMLElement>("[data-item]", ol);

    // Line that draws itself with scroll
    gsap.fromTo(
      "[data-line]",
      { scaleY: reduced ? 1 : 0 },
      { scaleY: 1, ease: "none", scrollTrigger: reduced ? undefined : { trigger: ol, start: "top 65%", end: "bottom 70%", scrub: true } },
    );

    items.forEach((item) => {
      const trigger = { trigger: item, start: "top 80%", once: true };
      gsap.from(item.querySelector("[data-node]"), { scale: 0, duration: 0.6, ease: "back.out(2.5)", scrollTrigger: trigger });
      gsap.from(item.querySelector("[data-card]"), {
        opacity: 0,
        x: reduced ? 0 : 56,
        duration: reduced ? 0.5 : 1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: trigger,
      });
    });
  }, root, [reduced]);

  return (
    <section ref={root} id="experience" aria-labelledby="experience-title" className="section-pad relative overflow-x-clip">
      <div className="wrap">
        <Reveal>
          <Eyebrow>02 / Experience</Eyebrow>
        </Reveal>
        <SplitHeading id="experience-title" className="mt-6 text-title text-foreground">
          Where I've <em className="heading-accent">worked</em>
        </SplitHeading>

        <ol ref={list} className="relative mt-16 max-w-[1100px] pl-9 md:pl-16" onPointerLeave={() => setHovered(null)}>
          <span aria-hidden className="absolute bottom-0 left-[7px] top-2 w-0 border-l-2 border-dashed border-foreground/35 md:left-[9px]" />
          <span data-line aria-hidden className="absolute bottom-0 left-[7px] top-2 w-0.5 origin-top bg-accent md:left-[9px]" />

          {experience.map((job, i) => (
            <li key={job.company + job.period} data-item className="relative pb-10 last:pb-0 md:pb-14" onPointerEnter={() => setHovered(i)} onFocus={() => setHovered(i)} onBlur={() => setHovered(null)}>
              <span
                data-node
                aria-hidden
                className="absolute -left-9 top-8 size-4 rotate-45 border-[1.5px] border-foreground bg-accent shadow-[2px_2px_0_hsl(var(--ink))] md:-left-16 md:top-10 md:size-[20px]"
              />

              <div data-card>
                <article className={cn("card-surface p-6 transition-opacity duration-500 md:p-9", hovered !== null && hovered !== i && "opacity-40")}>
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <p className="label tnum flex items-center gap-3 text-foreground">
                      <span className="rounded-[4px] bg-foreground px-2 py-1 text-background">Camp {String(experience.length - i).padStart(2, "0")}</span>
                      {job.period}
                    </p>
                    <span className="label -rotate-2 rounded-[4px] border-[1.5px] border-dashed border-accent-text px-2.5 py-1 text-accent-text">{job.type}</span>
                  </header>
                  <h3 className="mt-5 text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.1] tracking-[-0.025em]">{job.role}</h3>
                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] font-medium text-foreground">
                    {job.companyUrl ? (
                      <a href={job.companyUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-accent-text">
                        <span className="link-underline">{job.company}</span>
                        <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <span>{job.company}</span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-normal text-muted-foreground">
                      <MapPin aria-hidden className="size-3.5" />
                      {job.location}
                    </span>
                  </p>
                  <ClampText lines={5} className="mt-5 max-w-[75ch] text-secondary">{job.description}</ClampText>
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                    {job.tech.map((t) => (
                      <li key={t}>
                        <Pill>{t}</Pill>
                      </li>
                    ))}
                  </ul>
                </article>
              </div>
            </li>
          ))}
        </ol>

        {/* Quiet footnote: earlier roles, deliberately lighter than the camps above */}
        <div className="mt-14 max-w-[1100px] pl-9 md:mt-16 md:pl-16">
          <Reveal>
            <h3 className="label flex items-center gap-3 text-muted-foreground">
              Additional experience
              <span aria-hidden className="h-px flex-1 border-t border-dashed border-foreground/25" />
            </h3>
            <ul className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
              {additionalExperience.map((r) => (
                <li key={r.role}>
                  <p className="font-display text-[1.125rem] leading-snug text-foreground">{r.role}</p>
                  <p className="label mt-1 normal-case tracking-normal text-accent-text">{r.org}</p>
                  <p className="mt-2 max-w-[60ch] text-[14.5px] leading-relaxed text-secondary">{r.description}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
