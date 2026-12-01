import { useRef, useState, type KeyboardEvent } from "react";
import type { Logo } from "@/data/skills";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { StickerPit } from "@/components/ui/StickerPit";
import { cn } from "@/lib/utils";
import { BugHunt } from "./BugHunt";
import { CatchGame } from "./CatchGame";

type GameId = "pack" | "catch" | "hunt";

const GAMES: Array<{ id: GameId; name: string; blurb: string; pointerOnly?: boolean }> = [
  { id: "catch", name: "Catch the gear", blurb: "Slide the pack, dodge the bugs" },
  { id: "pack", name: "Pack the bag", blurb: "Throw gear into the backpack", pointerOnly: true },
  { id: "hunt", name: "Bug hunt", blurb: "Fire your skills at the bugs" },
];

/**
 * The skills arcade: three small games that all use the tech stack as ammo, loot and obstacles.
 * Only the active game is mounted, so the others cost nothing. Reduced motion gets the static sticker spread.
 */
export function GearArcade({ logos }: { logos: Logo[] }) {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const games = GAMES.filter((g) => fine || !g.pointerOnly);
  const [active, setActive] = useState<GameId>("catch");
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  if (reduced) return <StickerPit logos={logos} />;

  const current = games.find((g) => g.id === active) ?? games[0];

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + games.length) % games.length;
    setActive(games[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="tablist" aria-label="Skills mini games" className="flex flex-wrap gap-2.5">
          {games.map((g, i) => {
            const on = g.id === current.id;
            return (
              <button
                key={g.id}
                ref={(n) => {
                  tabs.current[i] = n;
                }}
                type="button"
                role="tab"
                id={`arcade-tab-${g.id}`}
                aria-selected={on}
                aria-controls="arcade-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(g.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border-[1.5px] border-foreground px-4 py-2 text-[13px] font-semibold transition-[translate,box-shadow,background-color,color] duration-200",
                  on
                    ? "bg-accent text-accent-foreground shadow-btn"
                    : "bg-elevated text-foreground hover:shadow-btn hover:[translate:-2px_-2px] active:shadow-none active:[translate:2px_2px]",
                )}
              >
                <span className="font-mono text-[11px] opacity-70">{String(i + 1).padStart(2, "0")}</span>
                {g.name}
              </button>
            );
          })}
        </div>
        <p className="label hidden sm:block">{current.blurb}</p>
      </div>

      <div role="tabpanel" id="arcade-panel" aria-labelledby={`arcade-tab-${current.id}`}>
        {current.id === "pack" && <StickerPit logos={logos} />}
        {current.id === "catch" && <CatchGame logos={logos} />}
        {current.id === "hunt" && <BugHunt logos={logos} />}
      </div>
    </div>
  );
}
