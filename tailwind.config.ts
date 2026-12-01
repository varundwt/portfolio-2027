import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  // heat-N classes are composed at runtime for the GitHub graph and legend
  safelist: ["heat-0", "heat-1", "heat-2", "heat-3", "heat-4"],
  theme: {
    container: { center: true, padding: "1.5rem", screens: { "2xl": "1440px" } },
    extend: {
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', '"Hanken Grotesk"', "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "sans-serif"],
        display: ['"Fraunces Variable"', "Georgia", "serif"],
        mono: ['"DM Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        // border tokens carry their own alpha, so no <alpha-value> here
        border: "hsl(var(--border))",
        "border-strong": "hsl(var(--border-strong))",
        input: "hsl(var(--border))",
        ring: token("ring"),
        background: token("background"),
        foreground: token("foreground"),
        elevated: token("elevated"),
        surface: token("surface"),
        secondary: { DEFAULT: token("secondary"), foreground: token("secondary-foreground") },
        muted: { DEFAULT: token("surface"), foreground: token("muted-foreground") },
        faint: token("faint"),
        accent: { DEFAULT: token("accent"), foreground: token("accent-foreground"), text: token("accent-text") },
        status: token("status"),
        popover: { DEFAULT: token("elevated"), foreground: token("foreground") },
        primary: { DEFAULT: token("accent"), foreground: token("accent-foreground") },
        card: { DEFAULT: token("elevated"), foreground: token("foreground") },
        destructive: { DEFAULT: token("destructive"), foreground: token("accent-foreground") },
        highlight: token("highlight"),
        "cursor-ink": token("cursor-ink"),
        sun: token("sun-core"),
        moon: token("moon"),
        pine: token("pine"),
        lake: token("lake"),
        mustard: token("mustard"),
        "paper-on-ink": token("paper-on-ink"),
        ink: token("ink"),
        paper: token("paper"),
      },
      boxShadow: { hard: "var(--hard)", "hard-sm": "var(--hard-sm)", "hard-lg": "var(--hard-hover)", btn: "3px 3px 0 hsl(var(--foreground))", "btn-lg": "5px 5px 0 hsl(var(--foreground))" },
      borderRadius: { card: "12px", lg: "var(--radius)", md: "calc(var(--radius) - 4px)", sm: "calc(var(--radius) - 8px)" },
      fontSize: {
        hero: ["clamp(4.75rem, 19vw, 19rem)", { lineHeight: "0.8", letterSpacing: "-0.05em", fontWeight: "400" }],
        title: ["clamp(2.75rem, 7.5vw, 7rem)", { lineHeight: "0.95", letterSpacing: "-0.03em", fontWeight: "400" }],
      },
      spacing: { section: "clamp(96px, 14vw, 200px)" },
      keyframes: {
        drift1: { "0%,100%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(6vw,4vh,0) scale(1.12)" } },
        drift2: { "0%,100%": { transform: "translate3d(0,0,0) scale(1)" }, "50%": { transform: "translate3d(-7vw,-5vh,0) scale(1.08)" } },
        pulseDot: { "0%": { boxShadow: "0 0 0 0 hsl(var(--status) / 0.55)" }, "70%,100%": { boxShadow: "0 0 0 8px hsl(var(--status) / 0)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        scrollLine: { "0%": { transform: "scaleY(0)", transformOrigin: "top" }, "50%": { transform: "scaleY(1)", transformOrigin: "top" }, "51%": { transform: "scaleY(1)", transformOrigin: "bottom" }, "100%": { transform: "scaleY(0)", transformOrigin: "bottom" } },
        bounceDot: { "0%,60%,100%": { transform: "translateY(0)", opacity: "0.5" }, "30%": { transform: "translateY(-5px)", opacity: "1" } },
        shimmer: { to: { backgroundPosition: "-200% 0" } },
        gradientShift: { "0%,100%": { backgroundPosition: "0% 50%" }, "50%": { backgroundPosition: "100% 50%" } },
      },
      animation: {
        drift1: "drift1 22s ease-in-out infinite",
        drift2: "drift2 28s ease-in-out infinite",
        "pulse-dot": "pulseDot 2s ease-out infinite",
        "spin-slow": "spinSlow 24s linear infinite",
        "scroll-line": "scrollLine 2.2s cubic-bezier(.65,0,.35,1) infinite",
        "bounce-dot": "bounceDot 1s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite",
        "gradient-shift": "gradientShift 10s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
