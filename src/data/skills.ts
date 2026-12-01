export interface SkillGroup {
  title: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  { title: "Frontend", items: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6+)", "HTML5", "CSS3", "Tailwind CSS", "CSS Modules", "App Router", "React Hook Form", "Zod"] },
  { title: "State Management", items: ["Context API", "React Query", "Redux Toolkit"] },
  { title: "Backend and APIs", items: ["REST APIs", "GraphQL", "Node.js", "Express.js"] },
  { title: "Performance and Architecture", items: ["SSR", "SSG", "ISR", "Lazy Loading", "Code Splitting", "Frontend Architecture", "Responsive Design", "SEO Optimization", "JSON-LD", "Core Web Vitals"] },
  { title: "Tools and Platforms", items: ["Git", "GitHub", "Postman", "Vite", "Jira", "Vercel", "Netlify", "CI/CD", "Agile Methodologies", "Google Tag Manager (GTM)"] },
  { title: "Database", items: ["MongoDB", "MySQL"] },
  { title: "Mobile and Cross Platform", items: ["Capacitor.js (Web to Android)"] },
];

export const alsoKnow: string[] = [
  "React Hooks", "Custom Hooks", "Functional Components", "Server Components", "Static Site Generation", "Semantic HTML",
  "Web Performance Optimization", "Authentication", "JWT", "UI/UX", "CMS", "WordPress Migration", "Meta Conversions API", "Full Stack Development",
];

export interface Logo {
  name: string;
  /** devicon slug, or simple-icons slug when `hex` is set */
  slug?: string;
  hex?: string;
  source?: "devicon" | "simple";
  /** Black-on-transparent icon: whitened only in dark mode */
  invertInDark?: boolean;
}

const dev = (name: string, slug: string, invertInDark = false): Logo => ({ name, slug, source: "devicon", invertInDark });
const simple = (name: string, slug: string, hex: string, invertInDark = false): Logo => ({ name, slug, hex, source: "simple", invertInDark });

export const logos: Logo[] = [
  dev("React", "react"), dev("Next.js", "nextjs", true), dev("TypeScript", "typescript"), dev("JavaScript", "javascript"),
  dev("HTML5", "html5"), dev("CSS3", "css3"), dev("Tailwind CSS", "tailwindcss"), { name: "CSS Modules" },
  dev("Redux Toolkit", "redux"), simple("React Query", "reactquery", "FF4154"), simple("React Hook Form", "reacthookform", "EC5990"),
  simple("Zod", "zod", "3E67B1"), simple("Framer Motion", "framer", "0055FF"), simple("Radix UI", "radixui", "161618", true),
  simple("ShadCN", "shadcnui", "000000", true), { name: "NextUI" }, { name: "Formik" }, simple("Axios", "axios", "5A29E4"),
  simple("Chart.js", "chartdotjs", "FF6384"), simple("Swiper", "swiper", "6332F6"), { name: "Embla Carousel" },
  simple("Lodash", "lodash", "3492FF"), { name: "Sonner" }, dev("GraphQL", "graphql"), dev("Node.js", "nodejs"),
  dev("Express.js", "express", true), dev("MongoDB", "mongodb"), dev("MySQL", "mysql"), simple("Capacitor.js", "capacitor", "119EFF"),
  dev("Vite", "vitejs"), dev("Git", "git"), dev("GitHub", "github", true), dev("Postman", "postman"),
  { name: "Postmark" }, dev("Jira", "jira"), dev("Vercel", "vercel", true), dev("Netlify", "netlify"),
  simple("Google Tag Manager", "googletagmanager", "246FDB"),
];

export function logoUrl(l: Logo): string | undefined {
  if (!l.slug) return undefined;
  return l.source === "devicon"
    ? `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${l.slug}/${l.slug}-original.svg`
    : `https://cdn.simpleicons.org/${l.slug}/${l.hex}`;
}
