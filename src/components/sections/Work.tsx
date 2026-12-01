import { useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { projects } from "@/data/projects";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { ProjectRow } from "@/components/ui/ProjectRow";

export function Work() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const reduced = useReducedMotion();

  // Rows: staggered translate + opacity, hairline draws left to right
  useGsapContext(() => {
    const rows = gsap.utils.toArray<HTMLElement>("[data-row]", list.current);
    rows.forEach((row) => {
      const trigger = { trigger: row, start: "top 88%", once: true };
      gsap.from(row, { opacity: 0, y: reduced ? 0 : 60, duration: reduced ? 0.5 : 1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: trigger });
      gsap.fromTo(row.querySelector("[data-hairline]"), { scaleX: reduced ? 1 : 0 }, { scaleX: 1, duration: 1.4, ease: "power3.inOut", scrollTrigger: trigger });
    });
  }, root, [reduced]);

  return (
    <section ref={root} id="work" aria-labelledby="work-title" className="section-pad relative">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Reveal>
              <Eyebrow>03 / Work</Eyebrow>
            </Reveal>
            <SplitHeading id="work-title" className="mt-6 text-title text-foreground">
              Things I've <em className="heading-accent">built</em>
            </SplitHeading>
          </div>
          <p className="label tnum">{projects.length} projects</p>
        </div>

        <ul ref={list} className="mt-16 border-t-[1.5px] border-foreground/80" onPointerLeave={() => setHovered(null)}>
          {projects.map((p, i) => (
            <li key={p.index}>
              <ProjectRow project={p} dimmed={hovered !== null && hovered !== i} onEnter={() => setHovered(i)} onLeave={() => setHovered((h) => (h === i ? null : h))} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
