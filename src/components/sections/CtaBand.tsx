import { ArrowUpRight, Download, FileText, Mail, MessageCircle } from "lucide-react";
import { links } from "@/data/links";
import { CtaButton } from "@/components/ui/CtaButton";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

// Hand-torn top and bottom edges: deterministic jagged polygon
const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const STEPS = 48;
const top = Array.from({ length: STEPS + 1 }, (_, i) => `${((i / STEPS) * 100).toFixed(2)}% ${(rnd(i, 1) * 2.2).toFixed(2)}%`);
const bottom = Array.from({ length: STEPS + 1 }, (_, i) => `${(((STEPS - i) / STEPS) * 100).toFixed(2)}% ${(97.8 + rnd(i, 4) * 2.2).toFixed(2)}%`);
const TORN = `polygon(${[...top, ...bottom].join(", ")})`;

const onBand = "!border-background shadow-[3px_3px_0_hsl(var(--accent))] hover:!shadow-[5px_5px_0_hsl(var(--accent))]";
// Mobile: icon-only round buttons (label stays for screen readers); desktop untouched
const iconOnly = "max-md:size-12 max-md:!p-0";
const label = "max-md:sr-only";
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function CtaBand() {
  return (
    <section id="cta" aria-labelledby="cta-title" className="relative mb-[clamp(96px,13vw,190px)] py-[clamp(88px,11vw,160px)] text-background">
      <div aria-hidden className="absolute inset-0 -z-0 bg-foreground" style={{ clipPath: TORN }} />
      <div className="wrap relative">
        <SplitHeading id="cta-title" className="max-w-[16ch] text-title text-background md:max-w-[20ch]">
          Got a project or a role? Let's build something <em className="heading-accent !text-accent dark:!text-accent-text">real.</em>
        </SplitHeading>
        <Reveal stagger={0.08} className="mt-12 flex flex-wrap gap-3">
          <CtaButton href={links.emailHref} className={cn(onBand, iconOnly, "max-md:!bg-elevated max-md:!text-foreground")}>
            <Mail aria-hidden className="size-4" /> <span className={label}>Email</span>
          </CtaButton>
          <CtaButton variant="outline" href={links.linkedin} className={cn(onBand, iconOnly)} {...ext}>
            <LinkedinIcon className="size-4" /> <span className={label}>LinkedIn</span>
            <ArrowUpRight aria-hidden className="hidden size-4 md:block" />
            <span className="sr-only md:hidden">(opens in a new tab)</span>
          </CtaButton>
          <CtaButton variant="outline" href={links.github} className={cn(onBand, iconOnly)} {...ext}>
            <GithubIcon className="size-4" /> <span className={label}>GitHub</span>
            <ArrowUpRight aria-hidden className="hidden size-4 md:block" />
            <span className="sr-only md:hidden">(opens in a new tab)</span>
          </CtaButton>
          <CtaButton variant="outline" href={links.whatsapp} className={cn(onBand, iconOnly)} {...ext}>
            <MessageCircle aria-hidden className="size-4" /> <span className={label}>WhatsApp</span>
            <ArrowUpRight aria-hidden className="hidden size-4 md:block" />
            <span className="sr-only md:hidden">(opens in a new tab)</span>
          </CtaButton>
          <CtaButton variant="outline" href={links.resume} download target="_blank" rel="noopener noreferrer" className={cn(onBand, "max-md:!bg-accent max-md:!text-accent-foreground")}>
            <Download aria-hidden className="size-4 md:hidden" />
            <FileText aria-hidden className="hidden size-4 md:block" />
            <span className="md:hidden">Download résumé</span>
            <span className="hidden md:inline">Résumé</span>
          </CtaButton>
        </Reveal>
      </div>
    </section>
  );
}
