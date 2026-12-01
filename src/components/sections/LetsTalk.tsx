import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Battery, Mail, Signal, Wifi } from "lucide-react";
import { chat } from "@/data/chat";
import { links } from "@/data/links";
import { profile } from "@/data/profile";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ChatBubble } from "@/components/ui/ChatBubble";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { TypingDots } from "@/components/ui/TypingDots";
import { GithubIcon, LinkedinIcon, WhatsappIcon } from "@/components/ui/icons";
import { Monogram } from "@/components/layout/Monogram";

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function LetsTalk() {
  const reduced = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [typing, setTyping] = useState(false);

  // Start once the section scrolls into view
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play the conversation: typing dots (600-900ms) before incoming messages, a short beat before mine
  useEffect(() => {
    if (!started) return;
    if (reduced) {
      setCount(chat.length);
      return;
    }
    let cancelled = false;
    const timers: number[] = [];
    const wait = (ms: number) => new Promise<void>((res) => timers.push(window.setTimeout(res, ms)));

    (async () => {
      for (let i = 0; i < chat.length; i++) {
        if (cancelled) return;
        const item = chat[i];
        if (item.from === "them") {
          setTyping(true);
          await wait(rand(600, 900));
          if (cancelled) return;
          setTyping(false);
        } else {
          await wait(i === 1 ? 700 : rand(450, 700));
          if (cancelled) return;
        }
        setCount(i + 1);
        await wait(250);
      }
    })();

    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
    };
  }, [started, reduced]);

  // Keep the newest message pinned to the bottom. The chat is not user-scrollable (page scroll passes
  // straight through it), so we just move it ourselves, again after the message pop-in settles.
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const pin = () => {
      el.scrollTop = el.scrollHeight;
    };
    pin();
    const t1 = window.setTimeout(pin, 120);
    const t2 = window.setTimeout(pin, 420);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [count, typing]);

  return (
    <section id="talk" aria-labelledby="talk-title" className="section-pad relative">
      <div className="wrap">
        <div className="mx-auto max-w-[520px]">
          <Reveal>
            <Eyebrow>09 / Radio check</Eyebrow>
          </Reveal>
          <SplitHeading id="talk-title" className="mt-6 text-[clamp(2.75rem,7vw,5rem)] leading-[1] text-foreground">
            Say <em className="heading-accent">hi.</em>
          </SplitHeading>
        </div>

        <Reveal className="mx-auto mt-14 w-full max-w-[380px]">
          {/* iPhone */}
          <div ref={frame} className="relative mx-auto w-full">
            {/* side buttons */}
            <span aria-hidden className="absolute -left-[3px] top-[104px] h-7 w-[4px] rounded-l-sm bg-ink" />
            <span aria-hidden className="absolute -left-[3px] top-[160px] h-12 w-[4px] rounded-l-sm bg-ink" />
            <span aria-hidden className="absolute -left-[3px] top-[222px] h-12 w-[4px] rounded-l-sm bg-ink" />
            <span aria-hidden className="absolute -right-[3px] top-[180px] h-[74px] w-[4px] rounded-r-sm bg-ink" />

            {/* titanium bezel */}
            <div className="relative rounded-[56px] bg-ink p-[11px] shadow-hard ring-1 ring-foreground/30">
              <div aria-hidden className="pointer-events-none absolute inset-[3px] rounded-[53px] ring-1 ring-white/15" />

              {/* screen */}
              <div className="relative overflow-hidden rounded-[45px] bg-elevated">
                {/* dynamic island */}
                <span aria-hidden className="absolute left-1/2 top-[11px] z-10 h-[30px] w-[102px] -translate-x-1/2 rounded-full bg-ink">
                  <span className="absolute right-[14px] top-1/2 size-[9px] -translate-y-1/2 rounded-full bg-[hsl(222_40%_14%)] ring-1 ring-white/10" />
                </span>

                {/* status bar */}
                <div className="flex h-[52px] items-center justify-between px-8 pt-1 text-foreground" aria-hidden>
                  <span className="tnum text-[14px] font-semibold tracking-tight">9:41</span>
                  <span className="flex items-center gap-1.5">
                    <Signal className="size-3.5" />
                    <Wifi className="size-3.5" />
                    <Battery className="size-[18px]" />
                  </span>
                </div>
            <header className="flex items-center gap-3 border-b border-border px-5 pb-3 pt-1">
              <span className="grid size-10 place-items-center rounded-full bg-surface text-accent-text">
                <Monogram className="size-6" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-[17px] text-foreground">{profile.name}</p>
                <p className="label flex items-center gap-1.5 normal-case tracking-normal">
                  <span aria-hidden className="size-1.5 animate-pulse-dot rounded-full bg-status" />
                  online
                </p>
              </div>
            </header>

            {/* Conversation */}
            <div
              ref={log}
              role="log"
              aria-live="polite"
              aria-label="Conversation with Varun"
              className="flex h-[min(500px,64vh)] flex-col gap-2.5 overflow-y-hidden px-4 py-5"
            >
              <AnimatePresence initial={false}>
                {chat.slice(0, count).map((m) => {
                  if (m.kind === "text") {
                    return (
                      <ChatBubble key={m.id} from={m.from}>
                        {m.text}
                      </ChatBubble>
                    );
                  }
                  if (m.kind === "reach") {
                    return (
                      <motion.div
                        key={m.id}
                        layout="position"
                        initial={{ opacity: 0, scale: 0.85, y: 14 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        style={{ transformOrigin: "100% 100%" }}
                        className="flex flex-col items-end gap-2"
                      >
                        <a href={links.emailHref} className="inline-flex items-center gap-2 rounded-full border border-accent bg-elevated px-4 py-2 text-[13px] font-semibold text-accent-text transition-colors hover:bg-accent hover:text-accent-foreground">
                          <Mail aria-hidden className="size-3.5" />
                          Email me
                        </a>
                        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-accent bg-elevated px-4 py-2 text-[13px] font-semibold text-accent-text transition-colors hover:bg-accent hover:text-accent-foreground">
                          <WhatsappIcon className="size-3.5" />
                          Chat on WhatsApp
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </motion.div>
                    );
                  }
                  return (
                    <div key={m.id} className="flex flex-col items-end gap-2">
                      <ChatBubble from="me">{m.text}</ChatBubble>
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="flex flex-wrap justify-end gap-2">
                        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-accent bg-elevated px-4 py-2 text-[13px] font-semibold text-accent-text transition-colors hover:bg-accent hover:text-accent-foreground">
                          <LinkedinIcon className="size-3.5" />
                          Connect on LinkedIn
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                        <a href={links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-accent bg-elevated px-4 py-2 text-[13px] font-semibold text-accent-text transition-colors hover:bg-accent hover:text-accent-foreground">
                          <GithubIcon className="size-3.5" />
                          Star me on GitHub
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </motion.div>
                    </div>
                  );
                })}
                {typing && (
                  <motion.div key="typing" layout="position" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }} style={{ transformOrigin: "0% 100%" }} className="flex justify-start">
                    <div className="rounded-[20px] rounded-bl-md bg-surface px-4 py-3">
                      <TypingDots />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* home indicator */}
            <div aria-hidden className="grid h-7 place-items-center">
              <span className="h-[5px] w-[130px] rounded-full bg-foreground/80" />
            </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
