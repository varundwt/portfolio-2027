export interface Project {
  index: string;
  title: string;
  badge: string;
  url?: string;
  /** Label shown when there is no public link. */
  privateLabel?: string;
  banner?: string;
  description: string;
  tech: string[];
}

export const projects: Project[] = [
  {
    index: "01",
    title: "AAFT Online Website",
    badge: "20+ course pages",
    url: "https://aaftonline.com",
    description:
      "A production e-learning marketing platform with 20+ diploma course pages built on a reusable, CMS-driven architecture with desktop and mobile layouts. Uses Server-Side Rendering (SSR), Incremental Static Regeneration (ISR), SEO metadata, JSON-LD and dynamic sitemaps, plus lead-generation flows with brochure enquiry and OTP verification.",
    tech: ["Next.js", "React.js", "TypeScript", "JavaScript", "Tailwind CSS", "CSS Modules", "SSR", "ISR", "JSON-LD", "Google Tag Manager"],
  },
  {
    index: "02",
    title: "StarClinch Official Website",
    badge: "Next.js · SSR",
    url: "https://starclinch.com",
    banner: "/assets/projects/starclinch.svg",
    description:
      "The official StarClinch website showcasing artist services and bookings. Built and optimized a scalable frontend architecture with Next.js, React.js and TypeScript, improving performance through SSR, lazy loading and rendering optimizations. Integrates REST and GraphQL APIs with authentication workflows, multi-language SEO optimization and seamless responsive design.",
    tech: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "GraphQL", "NextUI", "Emotion", "Swiper", "React Scroll Parallax", "Next SEO", "React Markdown"],
  },
  {
    index: "03",
    title: "Artist Cockpit",
    badge: "Dashboard",
    url: "https://artist.starclinch.com",
    banner: "/assets/projects/cockpit.jpg",
    description:
      "A scalable, Vite-powered React dashboard for artists to manage profiles, bookings, payments and gigs. Built with reusable UI components and optimized state management for maintainability, plus drag-and-drop scheduling with DnD Kit, rich text editing via TipTap, data visualization using Chart.js, and advanced form handling with React Hook Form and Zod validation.",
    tech: ["React", "JavaScript", "Tailwind CSS", "Vite", "Dnd Kit", "Radix UI", "React Hook Form", "Chart.js", "TipTap", "Zod", "Framer Motion"],
  },
  {
    index: "04",
    title: "StarClinch Pitch Deck",
    badge: "React + Tailwind",
    url: "https://pitchdeck.starclinch.com/",
    banner: "/assets/projects/starclinch.svg",
    description: "An interactive presentation platform built with React.js and Tailwind CSS, featuring dynamic components and smooth animations.",
    tech: ["React.js", "Tailwind CSS"],
  },
  {
    index: "05",
    title: "PitchBot Chrome Extension",
    badge: "Chrome extension",
    privateLabel: "Internal",
    banner: "/assets/projects/pitchbot.jpg",
    description:
      "A Chrome Extension for StarClinch Business Associates that automates internal workflows with real-time API integration, letting them filter and pitch artists to clients. Integrates with Pipedrive CRM for deal data pre-filling and supports multi-parameter artist filtering, profile management, and pitching via email or Shortlist App. Built with React, Vite and Tailwind CSS.",
    tech: ["React", "JavaScript", "Tailwind CSS", "Vite", "Radix UI", "Axios", "React Router DOM"],
  },
  {
    index: "06",
    title: "StarClinch for Artist App",
    badge: "Android + iOS",
    url: "https://play.google.com/store/apps/details?id=com.cockpit.app&hl=en_IN",
    banner: "/assets/projects/starclinch.svg",
    description: "Converted the StarClinch web application into Android and iOS apps using Capacitor.js while maintaining performance and responsive design.",
    tech: ["Capacitor.js", "React.js", "Android", "iOS"],
  },
  {
    index: "07",
    title: "Chai Par Charcha - News Portal",
    badge: "News portal",
    url: "https://chaiprcharcha.in",
    banner: "/assets/projects/chaipecharcha.png",
    description:
      "A responsive, Hindi-language news and discussion portal delivering in-depth articles, web stories and video roundups on politics, tech and lifestyle. Built with React.js for optimized performance and dynamic content rendering.",
    tech: ["React.js", "JavaScript", "HTML5", "CSS3"],
  },
];
