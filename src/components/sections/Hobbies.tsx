import type { ComponentType, CSSProperties } from "react";
import { motion, type Variants } from "framer-motion";
import { BookOpen, Bike, CookingPot, Dumbbell, Feather, Mic, NotebookPen, Pencil, PenLine, TreePine, type LucideProps } from "lucide-react";
import { hobbies, type Hobby } from "@/data/hobbies";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { cn } from "@/lib/utils";

/**
 * Hobbies as unofficial merit badges stitched onto a trail sash.
 * Every badge has its own shape, colour and a small hover trick that matches the activity.
 */

type Shape = "circle" | "hex" | "octagon";

const CLIP: Record<Shape, string> = {
  circle: "circle(50% at 50% 50%)",
  hex: "polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)",
  octagon: "polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)",
};

// Literal class strings so Tailwind keeps them.
const TONES = [
  "bg-accent text-ink",
  "bg-pine text-paper",
  "bg-mustard text-ink",
  "bg-lake text-paper",
  "bg-foreground text-background",
] as const;

const SHAPES: Shape[] = ["circle", "hex", "octagon", "circle", "hex", "octagon", "hex", "circle", "octagon", "hex"];
const TILTS = [-5, 3, -3, 5, -4, 4, -2, 5, -5, 3];

const wobble = (a: number): Variants => ({ rest: { rotate: 0, x: 0, y: 0, scale: 1 }, hover: { rotate: [0, -a, a, -a / 2, 0], transition: { duration: 0.7 } } });

// A tiny animation per activity, played while the badge is hovered or focused
const ICONS: Record<Hobby, { Icon: ComponentType<LucideProps>; v: Variants }> = {
  Writing: { Icon: PenLine, v: { rest: { x: 0, y: 0 }, hover: { x: [0, 5, -2, 6, 0], y: [0, -1, 1, -1, 0], transition: { duration: 0.8 } } } },
  Journaling: { Icon: NotebookPen, v: wobble(10) },
  Singing: { Icon: Mic, v: { rest: { scale: 1 }, hover: { scale: [1, 1.22, 1, 1.22, 1], transition: { duration: 0.9 } } } },
  Drawing: { Icon: Pencil, v: wobble(16) },
  Cooking: { Icon: CookingPot, v: { rest: { y: 0 }, hover: { y: [0, -7, 0, -5, 0], transition: { duration: 0.8 } } } },
  Gym: { Icon: Dumbbell, v: { rest: { y: 0, rotate: 0 }, hover: { y: [0, -9, 0, -9, 0], rotate: [0, -6, 0, 6, 0], transition: { duration: 1 } } } },
  Reading: { Icon: BookOpen, v: { rest: { scaleX: 1 }, hover: { scaleX: [1, 0.78, 1.06, 1], transition: { duration: 0.7 } } } },
  Poetry: { Icon: Feather, v: wobble(22) },
  Nature: { Icon: TreePine, v: { rest: { rotate: 0, originY: 1 }, hover: { rotate: [0, -7, 7, -4, 0], transition: { duration: 1.1 } } } },
  "Bike riding": { Icon: Bike, v: { rest: { x: 0 }, hover: { x: [0, 10, -10, 0], transition: { duration: 0.9, ease: "easeInOut" } } } },
};

function Badge({ name, i, reduced }: { name: Hobby; i: number; reduced: boolean }) {
  const { Icon, v } = ICONS[name];
  const clip = CLIP[SHAPES[i]];
  const tilt = TILTS[i];

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, scale: 0.55, rotate: tilt * 4 }}
      whileInView={{ opacity: 1, scale: 1, rotate: tilt }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: (i % 5) * 0.07 }}
      className="flex flex-col items-center"
    >
      <motion.button
        type="button"
        aria-label={`${name}, badge ${String(i + 1).padStart(2, "0")}`}
        initial="rest"
        animate="rest"
        whileHover={reduced ? undefined : "hover"}
        whileFocus={reduced ? undefined : "hover"}
        whileTap={{ scale: 0.94 }}
        variants={{ rest: { y: 0, rotate: 0 }, hover: { y: -8, rotate: -tilt / 2 } }}
        transition={{ type: "spring", stiffness: 300, damping: 14 }}
        data-cursor="wink"
        className="patch group relative block size-[clamp(68px,8vw,104px)] rounded-full outline-offset-8"
      >
        {/* ink outline */}
        <span aria-hidden className="absolute inset-0 bg-foreground" style={{ clipPath: clip } as CSSProperties} />
        {/* embroidered face */}
        <span aria-hidden className={cn("absolute inset-[2.5px] grid place-items-center", TONES[i % TONES.length])} style={{ clipPath: clip } as CSSProperties}>
          {/* stitched ring */}
          <span className="absolute inset-[13%] rounded-full border-[1.5px] border-dashed border-current opacity-55" />
          <motion.span variants={v} className="relative grid place-items-center">
            <Icon aria-hidden strokeWidth={1.6} className="size-[clamp(1.5rem,2.6vw,2.2rem)]" />
          </motion.span>
        </span>
      </motion.button>
      <p className="mt-2.5 text-center font-display text-[clamp(0.95rem,1.3vw,1.15rem)] leading-tight text-foreground">{name}</p>
    </motion.li>
  );
}

/** Phone version: a compact pill with a small embroidered icon. Tap it and the icon does its trick. */
function Chip({ name, i, reduced }: { name: Hobby; i: number; reduced: boolean }) {
  const { Icon, v } = ICONS[name];
  const clip = CLIP[SHAPES[i]];

  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 12, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay: (i % 4) * 0.05 }}
    >
      <motion.button
        type="button"
        initial="rest"
        animate="rest"
        whileTap={reduced ? undefined : "hover"}
        className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-foreground bg-elevated py-[3px] pl-[3px] pr-3 shadow-[2px_2px_0_hsl(var(--ink))] outline-offset-4 transition-[translate,box-shadow] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
      >
        <span aria-hidden className="relative grid size-7 place-items-center">
          <span className="absolute inset-0 bg-foreground" style={{ clipPath: clip } as CSSProperties} />
          <span className={cn("absolute inset-[1.5px] grid place-items-center", TONES[i % TONES.length])} style={{ clipPath: clip } as CSSProperties}>
            <motion.span variants={v} className="grid place-items-center">
              <Icon aria-hidden strokeWidth={1.8} className="size-3.5" />
            </motion.span>
          </span>
        </span>
        <span className="font-display text-[14px] leading-none text-foreground">{name}</span>
      </motion.button>
    </motion.li>
  );
}

export function Hobbies() {
  const reduced = useReducedMotion();

  return (
    <section id="hobbies" aria-labelledby="hobbies-title" className="section-pad relative">
      <div className="wrap">
        <Reveal>
          <Eyebrow>08 / Hobbies</Eyebrow>
        </Reveal>
        <SplitHeading id="hobbies-title" className="mt-6 max-w-[22ch] text-title text-foreground">
          What I do for <em className="heading-accent">fun</em>
        </SplitHeading>
        <Reveal as="p" className="mt-6 max-w-[48ch] text-[clamp(1.05rem,1.5vw,1.25rem)] text-secondary">
          When the laptop is closed, this is what I like to do.
        </Reveal>

        <Reveal className="mt-10">
          <div className="card-surface relative px-3.5 pb-5 pt-11 [background-image:radial-gradient(hsl(var(--foreground)/0.13)_1px,transparent_1.4px)] [background-size:18px_18px] md:px-10 md:pb-9 md:pt-14">
            <span aria-hidden className="tape absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2" />
            <p className="label absolute left-5 top-4 md:left-8">The sash · {hobbies.length} badges</p>
            {/* phone: compact pills */}
            <ul className="flex flex-wrap justify-center gap-2 md:hidden">
              {hobbies.map((h, i) => (
                <Chip key={h} name={h} i={i} reduced={reduced} />
              ))}
            </ul>
            {/* tablet and up: embroidered badges */}
            <ul className="hidden gap-x-4 gap-y-8 md:grid md:grid-cols-5">
              {hobbies.map((h, i) => (
                <Badge key={h} name={h} i={i} reduced={reduced} />
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
