import { useEffect, useRef } from "react";

/**
 * The page background is a still pond.
 * Nothing moves until you do: dragging the cursor (or a finger) across the page
 * trails your fingertip through the water, and the ripples spread, bounce off the
 * edges of the screen and fade out. When the water settles the loop stops.
 *
 * It is a classic height-field wave simulation on a low-resolution grid, shaded by
 * surface slope (light crests, dark troughs) and scaled up by the browser.
 */

const SCALE = 4; // CSS px per simulation cell
const DAMPING = 0.972; // closer to 1 = longer lasting ripples
const SETTLED = 0.01; // below this peak amplitude the pond counts as still
const GAIN = 0.55; // slope to opacity
const MAX_ALPHA = 0.16;

const rgb = (name: string, fallback: [number, number, number]): [number, number, number] => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
  return v.length === 3 && v.every((n) => !Number.isNaN(n)) ? (v as [number, number, number]) : fallback;
};

export function Pond() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    let cur = new Float32Array(0);
    let prev = new Float32Array(0);
    let img: ImageData | null = null;
    let hi = rgb("--pond-hi", [255, 255, 255]);
    let lo = rgb("--pond-lo", [52, 98, 168]);
    let raf = 0;
    let running = false;
    let lastX = -1;
    let lastY = -1;
    let quiet = 0;

    const resize = () => {
      w = Math.max(8, Math.ceil(window.innerWidth / SCALE));
      h = Math.max(8, Math.ceil(window.innerHeight / SCALE));
      canvas.width = w;
      canvas.height = h;
      cur = new Float32Array(w * h);
      prev = new Float32Array(w * h);
      img = ctx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        // Constant colours per pixel: only alpha changes while rendering
        img.data[i * 4 + 3] = 0;
      }
    };

    /** Press the surface down with a soft round fingertip. */
    const poke = (cx: number, cy: number, amp: number, r: number) => {
      const x0 = Math.round(cx / SCALE);
      const y0 = Math.round(cy / SCALE);
      const rr = r * r;
      for (let dy = -r; dy <= r; dy++) {
        const y = y0 + dy;
        if (y < 1 || y >= h - 1) continue;
        for (let dx = -r; dx <= r; dx++) {
          const x = x0 + dx;
          if (x < 1 || x >= w - 1) continue;
          const d = dx * dx + dy * dy;
          if (d > rr) continue;
          cur[y * w + x] -= amp * (1 - d / rr);
        }
      }
    };

    const step = () => {
      let peak = 0;
      for (let y = 1; y < h - 1; y++) {
        let i = y * w + 1;
        for (let x = 1; x < w - 1; x++, i++) {
          const v = ((cur[i - 1] + cur[i + 1] + cur[i - w] + cur[i + w]) * 0.5 - prev[i]) * DAMPING;
          prev[i] = v;
          const a = v < 0 ? -v : v;
          if (a > peak) peak = a;
        }
      }
      const t = prev;
      prev = cur;
      cur = t;
      return peak;
    };

    const render = () => {
      if (!img) return;
      const d = img.data;
      for (let y = 1; y < h - 1; y++) {
        let i = y * w + 1;
        for (let x = 1; x < w - 1; x++, i++) {
          // Light from the top left: slope facing the light is a crest, away is a trough
          const s = (cur[i - 1] - cur[i + 1] + cur[i - w] - cur[i + w]) * GAIN;
          const a = Math.min(MAX_ALPHA, s < 0 ? -s : s) * 255;
          const p = i * 4;
          const c = s > 0 ? hi : lo;
          d[p] = c[0];
          d[p + 1] = c[1];
          d[p + 2] = c[2];
          d[p + 3] = a;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = () => {
      const peak = step();
      render();
      if (peak < SETTLED) {
        if (++quiet > 20) {
          // Still water again: clear and stop spending any CPU
          ctx.clearRect(0, 0, w, h);
          running = false;
          return;
        }
      } else quiet = 0;
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      quiet = 0;
      if (!running && !document.hidden) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    const onMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      if (lastX < 0) {
        lastX = x;
        lastY = y;
        return;
      }
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      // Faster drags press harder; stamp along the path so quick moves leave a continuous wake
      const speed = Math.min(1, dist / 40);
      const amp = 0.22 + speed * 0.5;
      const n = Math.max(1, Math.ceil(dist / (SCALE * 2)));
      for (let k = 1; k <= n; k++) poke(lastX + (dx * k) / n, lastY + (dy * k) / n, amp / Math.sqrt(n) , 2);
      lastX = x;
      lastY = y;
      wake();
    };

    const onDown = (e: PointerEvent) => {
      // A tap is a droplet
      poke(e.clientX, e.clientY, 2.5, 2);
      lastX = e.clientX;
      lastY = e.clientY;
      wake();
    };

    const onLeave = () => {
      lastX = -1;
      lastY = -1;
    };

    const refreshColors = () => {
      hi = rgb("--pond-hi", [255, 255, 255]);
      lo = rgb("--pond-lo", [52, 98, 168]);
    };
    const mo = new MutationObserver(refreshColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let resizeT = 0;
    const onResize = () => {
      window.clearTimeout(resizeT);
      resizeT = window.setTimeout(resize, 200);
    };

    resize();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeT);
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pond" />;
}
