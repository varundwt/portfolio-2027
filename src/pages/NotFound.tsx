import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Monogram } from "@/components/layout/Monogram";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export default function NotFound() {
  return (
    <main className="relative grid min-h-[100svh] place-items-center overflow-hidden px-6">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-orb left-[10%] top-[15%] size-[420px] animate-drift1" />
      <div className="fixed right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <div className="relative max-w-xl">
        <Monogram className="mb-8 size-12 text-accent-text" />
        <p className="label">Error 404</p>
        <h1 className="mt-4 text-title text-foreground">
          Page not <em className="heading-accent">found.</em>
        </h1>
        <p className="mt-6 max-w-[48ch] text-secondary">The page you're looking for doesn't exist or has moved. Let's get you back to something real.</p>
        <Link
          to="/"
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-[14px] font-semibold text-accent-foreground transition hover:brightness-110"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back home
        </Link>
      </div>
    </main>
  );
}
