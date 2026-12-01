import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { links } from "@/data/links";

/** Shared "email copied" state so the C hotkey, palette and chat button stay in sync. */
let copied = false;
let timer: number | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

async function writeText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export async function copyEmail() {
  const ok = await writeText(links.email);
  if (!ok) {
    toast.error("Couldn't copy. Email: " + links.email);
    return;
  }
  toast.success("Email copied", { description: links.email });
  copied = true;
  emit();
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    copied = false;
    emit();
  }, 2200);
}

export function useCopyEmail() {
  const isCopied = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => copied,
    () => false,
  );
  const copy = useCallback(() => void copyEmail(), []);
  return { copied: isCopied, copy };
}
