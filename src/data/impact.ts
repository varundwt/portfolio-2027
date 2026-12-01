export interface ImpactTile {
  value: number;
  suffix: string;
  caption: string;
  /** Optional image slot. Hidden when absent. */
  image?: string;
}

export const impact: ImpactTile[] = [
  { value: 3, suffix: "+", caption: "years of industry experience building production web apps" },
  { value: 20, suffix: "+", caption: "diploma course pages shipped at AAFT Online on a CMS-driven architecture" },
  { value: 40, suffix: "%", caption: "up to 40% performance improvement at StarClinch (SSR, lazy loading, frontend optimization)" },
  { value: 7, suffix: "", caption: "projects shipped across websites, dashboards, a Chrome extension and mobile apps" },
  { value: 1, suffix: "", caption: "WordPress-to-Next.js migration delivered with legacy URL parity" },
  { value: 3, suffix: "", caption: "analytics and tracking layers wired up: Google Tag Manager, Core Web Vitals reporting and Meta Conversions API" },
];
