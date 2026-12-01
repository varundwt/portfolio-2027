import { alsoKnow, logos, skillGroups } from "@/data/skills";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { GearArcade } from "@/components/arcade/GearArcade";
import { pad } from "@/lib/utils";

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section-pad relative overflow-hidden">
      <div className="wrap">
        <Reveal>
          <Eyebrow>06 / Skills</Eyebrow>
        </Reveal>
        <SplitHeading id="skills-title" className="mt-6 max-w-[15ch] text-title text-foreground">
          What I <em className="heading-accent">know</em>
        </SplitHeading>

        <Reveal className="mt-14">
          <GearArcade logos={logos} />
        </Reveal>
      </div>

      <div className="wrap mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-none tracking-[-0.03em]">
            The full <i className="heading-accent">list</i>
          </h3>
          <p className="label tnum hidden sm:block">{skillGroups.reduce((n, g) => n + g.items.length, 0)} items checked</p>
        </div>

        {/* One compact card: a ruled row per group, small chips, so the whole list reads at a glance */}
        <Reveal>
          <div className="card-surface relative px-5 py-1 pt-3 md:px-7 md:pt-4">
            <span aria-hidden className="tape -top-3 left-8 -rotate-3 !w-20" />
            <ul className="divide-y-2 divide-dotted divide-foreground/30">
              {skillGroups.map((g) => (
                <li key={g.title} className="grid gap-1.5 py-2.5 md:grid-cols-[272px_1fr] md:items-baseline md:gap-5 md:py-2.5">
                  <h3 className="flex items-baseline justify-between gap-3 md:justify-start">
                    <span className="flex items-center gap-2 whitespace-nowrap font-display text-[1.05rem] leading-tight tracking-[-0.01em]">
                      <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-accent" />
                      {g.title}
                    </span>
                    <span className="label tnum !text-[10px]">{pad(g.items.length)}</span>
                  </h3>
                  <ul className="flex flex-wrap gap-1 md:gap-1.5">
                    {g.items.map((item) => (
                      <li key={item} className="rounded-md border border-foreground/25 bg-background/50 px-2 py-[2px] text-[12px] md:text-[12.5px] font-medium leading-snug text-foreground">
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal className="mt-8 grid gap-3 border-t-[1.5px] border-foreground/80 pt-5 md:grid-cols-[170px_1fr] md:gap-8">
          <p className="label pt-1 text-foreground">Also working knowledge of:</p>
          <ul className="flex flex-wrap gap-2">
            {alsoKnow.map((k) => (
              <li key={k}>
                <span className="inline-flex rounded-md border border-dashed border-foreground/50 px-2.5 py-1 font-mono text-[11.5px] text-secondary">+ {k}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
