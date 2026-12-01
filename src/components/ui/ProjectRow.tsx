import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { Pill } from "./Pill";
import { ClampText } from "./ClampText";

interface Props {
  project: Project;
  dimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
}

/** One entry of the expedition log. The title link is stretched over the whole row. */
export function ProjectRow({ project, dimmed, onEnter, onLeave }: Props) {
  const { url, privateLabel } = project;
  const TitleTag = url ? "a" : "span";

  return (
    <article
      data-row
      data-cursor={url ? "view" : undefined}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
      className="group relative"
    >
      <div className={cn("grid gap-6 py-10 transition-opacity duration-500 md:py-14 lg:grid-cols-12 lg:gap-8", dimmed && "opacity-30")}>
        <div className="flex items-start justify-between lg:col-span-2 lg:block">
          <span className="label mb-2 hidden !text-[10px] lg:block">Entry</span>
          <span
            aria-hidden
            className="tnum block font-display text-[clamp(3.25rem,7vw,6.5rem)] italic leading-[0.85] tracking-[-0.05em] text-foreground/25 transition-colors duration-500 [font-variation-settings:'SOFT'_100,'WONK'_1] group-hover:text-accent-text"
          >
            {project.index}
          </span>
        </div>

        <div className="lg:col-span-6">
          <span className="label mb-4 inline-flex rounded-md border-[1.5px] border-foreground px-2.5 py-1 text-foreground">{project.badge}</span>
          <h3 className="font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] tracking-[-0.03em] transition-[font-variation-settings] duration-500 [font-variation-settings:'SOFT'_60,'WONK'_0] group-hover:[font-variation-settings:'SOFT'_100,'WONK'_1]">
            <TitleTag
              {...(url ? { href: url, target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-flex items-start gap-2 after:absolute after:inset-0 after:content-['']"
            >
              <span className="link-underline group-hover:italic">{project.title}</span>
              {url && (
                <ArrowUpRight
                  aria-hidden
                  className="mt-[0.2em] size-[0.6em] shrink-0 text-muted-foreground transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent-text"
                />
              )}
              {url && <span className="sr-only"> (opens in a new tab)</span>}
            </TitleTag>
          </h3>
          <ClampText lines={2.5} className="mt-5 max-md:relative max-md:z-10 max-w-[62ch] text-secondary">{project.description}</ClampText>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-4">
          <ul className="flex flex-wrap gap-2" aria-label="Technologies">
            {project.tech.map((t) => (
              <li key={t}>
                <Pill>{t}</Pill>
              </li>
            ))}
          </ul>
          <p className="label text-foreground">
            {url ? (
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="size-1.5 rotate-45 bg-accent" />
                {new URL(url).hostname.replace("www.", "")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <span aria-hidden className="size-1.5 rotate-45 bg-faint" />
                {privateLabel}
              </span>
            )}
          </p>
        </div>
      </div>
      <div data-hairline aria-hidden className="absolute inset-x-0 bottom-0 h-0 origin-left border-b-[1.5px] border-foreground/80" />
    </article>
  );
}
