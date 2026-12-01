import { lazy, Suspense, useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { markReady, PRELOAD_KEY } from "@/lib/appState";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { DotNav } from "@/components/layout/DotNav";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { Preloader } from "@/components/layout/Preloader";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { GlobalShortcuts } from "@/components/layout/GlobalShortcuts";
import { SkipLink } from "@/components/layout/SkipLink";
import { Hero } from "@/components/sections/Hero";
import { Impact } from "@/components/sections/Impact";
import { CtaBand } from "@/components/sections/CtaBand";

// Below-the-fold sections are code-split. The same loaders are used to prefetch them after idle.
const loaders = {
  about: () => import("@/components/sections/About").then((m) => ({ default: m.About })),
  work: () => import("@/components/sections/Work").then((m) => ({ default: m.Work })),
  experience: () => import("@/components/sections/Experience").then((m) => ({ default: m.Experience })),
  github: () => import("@/components/sections/GitHubGraph").then((m) => ({ default: m.GitHubGraph })),
  skills: () => import("@/components/sections/Skills").then((m) => ({ default: m.Skills })),
  education: () => import("@/components/sections/Education").then((m) => ({ default: m.Education })),
  hobbies: () => import("@/components/sections/Hobbies").then((m) => ({ default: m.Hobbies })),
  talk: () => import("@/components/sections/LetsTalk").then((m) => ({ default: m.LetsTalk })),
  contact: () => import("@/components/sections/Contact").then((m) => ({ default: m.Contact })),
};

const About = lazy(loaders.about);
const Work = lazy(loaders.work);
const Experience = lazy(loaders.experience);
const GitHubGraph = lazy(loaders.github);
const Skills = lazy(loaders.skills);
const Education = lazy(loaders.education);
const Hobbies = lazy(loaders.hobbies);
const LetsTalk = lazy(loaders.talk);
const Contact = lazy(loaders.contact);

/** Keeps the section id in the DOM while its chunk loads so anchors and scroll-spy still work. */
function Lazy({ id, children }: { id: string; children: React.ReactNode }) {
  return <Suspense fallback={<div id={id} aria-hidden className="min-h-[100svh]" />}>{children}</Suspense>;
}

const shouldPreload = () => {
  if (prefersReducedMotion()) return false;
  try {
    return !sessionStorage.getItem(PRELOAD_KEY);
  } catch {
    return true;
  }
};

export default function Index() {
  const [loading, setLoading] = useState(shouldPreload);

  useEffect(() => {
    if (!loading) markReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Layout hygiene: refresh ScrollTrigger after fonts load, after lazy chunks land, and on late height changes
  useEffect(() => {
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        // Chunks land in any order: keep triggers sorted by page position so the Impact pin measures correctly
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 200);
    };

    document.fonts.ready.then(refresh);

    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const prefetch = () => Promise.all(Object.values(loaders).map((l) => l())).then(refresh);
    if (idle) idle(() => void prefetch());
    else window.setTimeout(() => void prefetch(), 1200);

    let lastHeight = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastHeight) > 2) {
        lastHeight = h;
        refresh();
      }
    });
    ro.observe(document.body);

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  return (
    <>
      <SkipLink />
      {loading && <Preloader onDone={() => setLoading(false)} />}
      <Navbar />
      <ScrollProgress />
      <DotNav />
      <CustomCursor />
      <CommandPalette />
      <GlobalShortcuts />

      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Lazy id="about"><About /></Lazy>
        <Lazy id="experience"><Experience /></Lazy>
        <Lazy id="work"><Work /></Lazy>
        <CtaBand />
        <Lazy id="github"><GitHubGraph /></Lazy>
        <Impact />
        <Lazy id="skills"><Skills /></Lazy>
        <Lazy id="education"><Education /></Lazy>
        <Lazy id="hobbies"><Hobbies /></Lazy>
        <Lazy id="talk"><LetsTalk /></Lazy>
      </main>
      <Lazy id="contact"><Contact /></Lazy>
    </>
  );
}

