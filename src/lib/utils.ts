import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge about the custom font-size tokens so `text-title` isn't mistaken for a colour
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["hero", "title"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const pad = (n: number, len = 2) => String(n).padStart(len, "0");

/** Clamp helper */
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
