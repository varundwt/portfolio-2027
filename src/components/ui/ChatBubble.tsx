import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  from: "them" | "me";
  children: ReactNode;
  className?: string;
}

/** Springs in from its side. Incoming = surface bubble, mine = accent bubble. */
export function ChatBubble({ from, children, className }: Props) {
  const mine = from === "me";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, scale: 0.7, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      style={{ transformOrigin: mine ? "100% 100%" : "0% 100%" }}
      className={cn("flex w-full", mine ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[82%] px-4 py-2.5 text-[14px] leading-snug",
          mine
            ? "rounded-[20px] rounded-br-md bg-accent text-accent-foreground"
            : "rounded-[20px] rounded-bl-md bg-surface text-foreground",
          className,
        )}
      >
        {children}
      </div>
    </motion.div>
  );
}
