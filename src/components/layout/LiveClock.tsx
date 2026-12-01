import { useClock } from "@/hooks/useClock";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";

/** "hh:mm:ss AM · India", updating every second in Asia/Kolkata. */
export function LiveClock({ className }: { className?: string }) {
  const time = useClock(profile.timeZone);
  return (
    <span className={cn("label tnum inline-flex items-center gap-2", className)} aria-label="Current local time in India">
      <time className="tnum" dateTime={time}>{time}</time>
      <span aria-hidden>·</span>
      <span>India</span>
    </span>
  );
}
