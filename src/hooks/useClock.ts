import { useEffect, useState } from "react";

const formatters = new Map<string, Intl.DateTimeFormat>();

function format(timeZone: string, now = new Date()) {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    formatters.set(timeZone, f);
  }
  return f.format(now);
}

/** "hh:mm:ss AM" in the given time zone, ticking every second. */
export function useClock(timeZone: string) {
  const [time, setTime] = useState(() => format(timeZone));
  useEffect(() => {
    const tick = () => setTime(format(timeZone));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}
