import { cn } from "@/lib/utils";

/** Section marker: a survey diamond plus a mono caption, e.g. "01 / About". */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("label flex items-center gap-3 text-foreground", className)}>
      <span aria-hidden className="block size-2.5 rotate-45 border-[1.5px] border-foreground bg-accent" />
      {children}
      <span aria-hidden className="h-0 w-10 border-t-2 border-dotted border-foreground/40" />
    </p>
  );
}
