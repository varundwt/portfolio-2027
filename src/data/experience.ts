export interface Experience {
  role: string;
  company: string;
  companyUrl?: string;
  location: string;
  period: string;
  type: "Full-time" | "Freelance";
  description: string;
  tech: string[];
}

/** Newest first. */
export const experience: Experience[] = [
  {
    role: "Frontend Engineer",
    company: "AAFT Online",
    companyUrl: "https://aaftonline.com",
    location: "Noida, India",
    period: "Jun 2026 to Present",
    type: "Full-time",
    description:
      "Building a production-scale e-learning marketing platform using Next.js, React.js, TypeScript and JavaScript. Developed 20+ diploma course pages using a reusable, CMS-driven frontend architecture with desktop and mobile layouts. Improved SEO and page performance through SSR, ISR, metadata, JSON-LD and dynamic sitemaps. Built lead generation flows including brochure enquiry, OTP verification and REST API integration with marketing attribution. Developed the Referral Programme landing page with responsive UI using Tailwind CSS and CSS Modules. Integrated analytics and conversion tracking using Google Tag Manager (GTM), Core Web Vitals reporting and Meta Conversions API. Collaborated on frontend architecture, CMS content editors and a WordPress-to-Next.js migration with legacy URL parity.",
    tech: ["Next.js", "React.js", "TypeScript", "JavaScript", "Tailwind CSS", "CSS Modules", "SSR", "ISR", "JSON-LD", "REST API", "Google Tag Manager", "Meta Conversions API", "Core Web Vitals"],
  },
  {
    role: "Associate Frontend Engineer",
    company: "StarClinch",
    companyUrl: "https://www.starclinch.com",
    location: "Delhi, India",
    period: "Sep 2024 to May 2026",
    type: "Full-time",
    description:
      "Led frontend development for scalable web applications using React.js, Next.js and TypeScript. Improved application performance by up to 40% through SSR, lazy loading and frontend optimization techniques. Integrated REST and GraphQL APIs with secure authentication and optimized data flow. Built responsive and reusable UI components for production-scale applications. Converted existing web applications into Android applications using Capacitor.js. Collaborated with backend teams for seamless API integration and feature delivery. Worked on frontend architecture, state management (Context API, React Query) and performance optimization.",
    tech: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "SSR", "Lazy Loading", "GraphQL", "REST API", "React Query", "Context API", "Capacitor.js", "Formik", "Framer Motion", "Zod", "Yup", "Radix UI", "Axios", "Next SEO", "ESLint", "Prettier"],
  },
  {
    role: "Freelance Frontend Developer",
    company: "Self Employed",
    location: "Haldwani, India",
    period: "Feb 2023 to Aug 2024",
    type: "Freelance",
    description:
      "Developed responsive, interactive and performance-optimized web applications using React.js, JavaScript (ES6+), HTML5, CSS3, Node.js and Express.js, integrating third-party APIs, dynamic data rendering and authentication workflows. Deployed applications on Vercel and Netlify, applying frontend optimization and responsive design practices while collaborating with clients to improve UI/UX, performance and application responsiveness.",
    tech: ["React.js", "JavaScript (ES6+)", "HTML5", "CSS3", "Node.js", "Express.js", "Redux", "MongoDB", "Netlify", "Vercel", "Git", "Jest", "React Testing Library"],
  },
];

/** Earlier roles, shown as a quiet footnote under the main experience. */
export interface AdditionalRole {
  role: string;
  org: string;
  description: string;
}

export const additionalExperience: AdditionalRole[] = [
  {
    role: "Technical Support Associate",
    org: "Teleperformance (Western Digital Process)",
    description:
      "Resolved technical storage and hardware issues via email support for international customers across the US, Canada, and Australia while meeting strict SLA timelines.",
  },
  {
    role: "Physics Educator (Classes 10–12)",
    org: "Universal Convent School, Dwarahat",
    description: "Taught senior secondary physics, simplifying complex analytical and problem-solving concepts for students.",
  },
];
