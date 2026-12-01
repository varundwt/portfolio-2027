import { useState } from "react";
import { logoUrl, type Logo } from "@/data/skills";
import { cn } from "@/lib/utils";

/** Logo + name pill. Falls back to a text-only pill when the logo is missing or fails to load. */
export function LogoPill({ logo, className }: { logo: Logo; className?: string }) {
  const url = logoUrl(logo);
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("pill gap-2.5 px-4 py-2.5 text-[14px] text-foreground", className)}>
      {url && !failed && (
        <img
          src={url}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className={cn("size-5 object-contain", logo.invertInDark && "dark:invert")}
        />
      )}
      {logo.name}
    </span>
  );
}
