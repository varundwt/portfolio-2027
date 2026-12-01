import { useEffect, useState } from "react";

/** Returns the id of the section currently crossing the middle of the viewport. */
export function useScrollSpy(ids: string[], initial = ids[0]) {
  const [active, setActive] = useState(initial);
  const key = ids.join("|");

  useEffect(() => {
    const visible = new Map<string, number>();
    const observers: IntersectionObserver[] = [];

    const attach = () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) visible.set(id, entry.intersectionRatio);
            else visible.delete(id);
            // Pick the last (furthest down) section that crosses the middle band
            const hit = ids.filter((i) => visible.has(i)).pop();
            if (hit) setActive(hit);
          },
          { rootMargin: "-45% 0px -50% 0px" },
        );
        io.observe(el);
        observers.push(io);
      });
    };

    attach();
    // Sections are lazy-loaded: retry once they exist
    const retry = window.setTimeout(() => {
      observers.forEach((o) => o.disconnect());
      observers.length = 0;
      attach();
    }, 2500);

    return () => {
      window.clearTimeout(retry);
      observers.forEach((o) => o.disconnect());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return active;
}
