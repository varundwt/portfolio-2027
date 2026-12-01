import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGsapContext } from "@/hooks/useGsapContext";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { links } from "@/data/links";
import { profile } from "@/data/profile";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { Footer } from "@/components/layout/Footer";

const contactLinks = [
  { label: "Email", value: links.email, href: links.emailHref, external: false },
  { label: "WhatsApp", value: "+91 96273 85102", href: links.whatsapp, external: true },
  { label: "Phone", value: links.phone, href: links.phoneHref, external: false },
  { label: "LinkedIn", value: "in/semiintrovert", href: links.linkedin, external: true },
  { label: "GitHub", value: `github.com/${links.githubUser}`, href: links.github, external: true },
  { label: "Résumé", value: "Download PDF", href: links.resume, external: true, download: true },
];

// Extruded "3D" depth for the filled letters: a stack of hard shadows stepping down and to the right
const EXTRUDE = Array.from({ length: 16 }, (_, i) => `${((i + 1) * 0.0045).toFixed(4)}em ${((i + 1) * 0.0045).toFixed(4)}em 0 hsl(var(--ext))`).join(", ");

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  // On scroll-in the wordmark fills with blue (3D) on its own and stays filled
  useGsapContext(() => {
    const el = mark.current!;
    if (prefersReducedMotion()) {
      gsap.set(el, { "--sweep": 100 });
      return;
    }
    gsap.fromTo(el, { "--sweep": 0 }, { "--sweep": 100, duration: 1.8, ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
  }, root);

  return (
    <footer ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t-[1.5px] border-foreground pt-section">
      <div className="wrap">
        <Reveal>
          <Eyebrow>10 / Summit register</Eyebrow>
        </Reveal>

        {/* w-max: fill layer must match the nowrap text width, not the wrap — otherwise the sweep clips mid-glyph above ~1526px */}
        <div ref={mark} className="relative mt-10 w-max max-w-none select-none" style={{ "--sweep": 0 } as React.CSSProperties}>
          <h2 id="contact-title" aria-label={profile.name} className="whitespace-nowrap text-[clamp(3rem,16.5vw,17rem)] font-display font-normal italic leading-[0.95] tracking-[-0.03em] [font-optical-sizing:auto] [font-variation-settings:'SOFT'_60,'WONK'_0] text-background [-webkit-text-stroke:3px_hsl(var(--foreground))] [paint-order:stroke_fill]">
            <span aria-hidden>{profile.name}</span>
          </h2>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 [--ext:var(--foreground)] dark:[--ext:var(--lake)] whitespace-nowrap text-[clamp(3rem,16.5vw,17rem)] font-display font-normal italic leading-[0.95] tracking-[-0.03em] [font-optical-sizing:auto] [font-variation-settings:'SOFT'_60,'WONK'_0] text-accent [-webkit-text-stroke:3px_hsl(var(--foreground))] [paint-order:stroke_fill]"
            style={{
              clipPath: "inset(-0.4em calc(100% - var(--sweep) * 1% - var(--sweep) * 0.0055em) -0.55em -0.08em)",
              textShadow: EXTRUDE,
              translate: "calc(var(--sweep) * -0.0006em) calc(var(--sweep) * -0.0006em)",
            }}
          >
            {profile.name}
          </span>
        </div>
        <p className="mt-4 font-display text-[clamp(1.1rem,2vw,1.5rem)] text-secondary">{profile.title}</p>

        <Reveal as="ul" className="mt-16 grid gap-x-12 md:grid-cols-2">
          {contactLinks.map((l) => (
            <li key={l.label} className="border-b border-dashed border-foreground/25">
              <a
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                {...(l.download ? { download: true, target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-accent-text"
              >
                <span className="label w-24 shrink-0">{l.label}</span>
                <span aria-hidden className="mb-1 hidden flex-1 self-end border-b-2 border-dotted border-foreground/30 sm:block" />
                <span className="max-w-[60%] truncate max-sm:flex-1 max-sm:max-w-none sm:flex-none text-[clamp(1rem,1.6vw,1.25rem)] font-medium text-foreground transition-all duration-500 group-hover:translate-x-2 group-hover:text-accent-text">
                  {l.value}
                  {l.external && <span className="sr-only"> (opens in a new tab)</span>}
                </span>
                <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent-text" />
              </a>
            </li>
          ))}
        </Reveal>
      </div>

      <Footer />
    </footer>
  );
}
