import { useState } from "react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

const initialsOf = (title: string) =>
  title
    .split(/\s+/)
    .filter((w) => /^[A-Za-z0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/**
 * Project banner. Uses the image when it exists and loads; otherwise a generated cover:
 * contour rings on paper with the project's initials, so a missing image still looks designed.
 */
export function ProjectCover({ project, className, eager = false }: { project: Project; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const showImage = project.banner && !failed;
  const isSvg = project.banner?.endsWith(".svg");

  return (
    <div className={cn("relative aspect-[16/10] w-full overflow-hidden rounded-sm border-[1.5px] border-foreground/80 bg-surface", className)}>
      {showImage ? (
        <>
          <div aria-hidden className="absolute inset-0 bg-surface" />
          <img
            src={project.banner}
            alt={`${project.title} banner`}
            width={1200}
            height={750}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            onError={() => setFailed(true)}
            className={cn("relative size-full", isSvg ? "object-contain p-10" : "object-cover")}
          />
        </>
      ) : (
        <div aria-hidden className="relative grid size-full place-items-center overflow-hidden bg-surface">
          <span
            className="absolute inset-0 opacity-90"
            style={{
              background:
                "repeating-radial-gradient(ellipse 120% 90% at 28% 38%, transparent 0 13px, hsl(var(--foreground) / 0.2) 13px 14.5px), repeating-radial-gradient(ellipse 90% 120% at 82% 74%, transparent 0 17px, hsl(var(--foreground) / 0.14) 17px 18.5px)",
            }}
          />
          <span className="absolute left-[12%] top-[16%] size-[34%] rounded-full bg-accent mix-blend-multiply opacity-80 dark:mix-blend-normal dark:opacity-60" />
          <span className="relative select-none font-display text-[clamp(3.5rem,9vw,6rem)] italic leading-none tracking-[-0.05em] text-foreground [font-variation-settings:'SOFT'_100,'WONK'_1]">
            {initialsOf(project.title)}
          </span>
        </div>
      )}
    </div>
  );
}
