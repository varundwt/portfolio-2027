export const profile = {
  name: "Varun Pandey",
  firstName: "Varun",
  lastName: "Pandey",
  initials: "VP",
  title: "Frontend Developer",
  location: "Noida, Uttar Pradesh, India",
  locationShort: "Noida, India",
  timeZone: "Asia/Kolkata",
  year: 2026,
  status: "open to opportunities and collaborations",
  tagline: "I build it, speed it up, and make it move.",
  summary:
    "Frontend Developer with 3+ years of industry experience building scalable and high-performance web applications using React.js, Next.js, TypeScript and JavaScript. Currently building production e-learning and marketing platforms at AAFT Online. Experienced in responsive UI development, REST API integration, Server-Side Rendering (SSR), Incremental Static Regeneration (ISR), SEO optimization and frontend architecture. Familiar with Node.js, Express.js, MongoDB and MySQL for full-stack collaboration.",
  heroIntro:
    "Frontend developer with 3+ years of experience building scalable, high-performance web applications with React, Next.js and TypeScript. Currently shipping a production e-learning platform at AAFT Online.",
  quickFacts: [
    { label: "Location", value: "Noida, India" },
    { label: "Experience", value: "3+ years" },
    { label: "Now", value: "Frontend Engineer at AAFT Online" },
    { label: "Stack", value: "React, Next.js, TypeScript" },
  ],
} as const;

export interface Wink {
  word: string;
  fact: string;
}

/** Dashed-word tooltips in the hero intro. */
export const heroWinks: Record<string, Wink> = {
  scalable: { word: "scalable", fact: "CMS-driven pages, reusable by design." },
  nextjs: { word: "Next.js", fact: "SSR, ISR, App Router. Yes, all three." },
  perf: { word: "high-performance", fact: "Up to 40% faster at StarClinch." },
};

/** Dashed-word tooltips in the first About paragraph. */
export const aboutWinks: Record<string, Wink> = {
  react: { word: "React.js", fact: "Reusable components, CMS-driven pages." },
  ts: { word: "TypeScript", fact: "Across AAFT Online and StarClinch." },
  seo: { word: "SEO-friendly", fact: "SSR, ISR, JSON-LD and dynamic sitemaps." },
};

/**
 * About paragraphs. Segments tagged `hl` are bright highlighted words,
 * `wink` segments are dashed words (key into aboutWinks).
 */
export type Segment = string | { hl: string; wink?: keyof typeof aboutWinks } | { wink: keyof typeof aboutWinks; text: string };

export const aboutParagraphs: Segment[][] = [
  [
    "I'm a Frontend Developer with 3+ years of industry experience building scalable, high-performance web applications with ",
    { hl: "React.js", wink: "react" },
    ", ",
    { hl: "Next.js" },
    ", ",
    { hl: "TypeScript", wink: "ts" },
    " and ",
    { hl: "JavaScript" },
    ". I care about responsive UI, clean frontend architecture and ",
    { wink: "seo", text: "SEO-friendly" },
    " experiences that load fast and work well on every device.",
  ],
  [
    "Currently, I'm a Frontend Engineer at ",
    { hl: "AAFT Online" },
    ", where I build a production-scale e-learning marketing platform using ",
    { hl: "Next.js" },
    ", ",
    { hl: "React" },
    " and ",
    { hl: "TypeScript" },
    ". I've delivered 20+ diploma course pages on a reusable, CMS-driven architecture, improved SEO and performance with SSR, ISR, JSON-LD and dynamic sitemaps, and built lead-generation flows with OTP verification and marketing attribution, alongside a WordPress-to-Next.js migration with legacy URL parity.",
  ],
  [
    "Previously, I was an Associate Frontend Engineer at ",
    { hl: "StarClinch" },
    ", where I led frontend development for scalable web applications, improved performance by up to 40% through SSR, lazy loading and frontend optimization, integrated ",
    { hl: "REST and GraphQL" },
    " APIs, and converted web apps into Android applications using ",
    { hl: "Capacitor.js" },
    ". Before that, I worked as a Freelance Frontend Developer, building responsive React applications with ",
    { hl: "Node.js and Express.js" },
    " backends, third-party API integrations and authentication workflows, deployed on Vercel and Netlify.",
  ],
  [
    "Outside of work, I'm often experimenting with new design-to-code workflows, contributing to side projects, or refining my skills in system design and web performance. When I'm not in front of a screen, you'll probably find me on a mountain trail or deep in a history book.",
  ],
];
