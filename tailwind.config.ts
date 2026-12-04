import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ── shadcn/ui tokens ──────────────────────────────────────────────────
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },

        // ── BetPulse design tokens (mirrors components/theme.ts) ──────────
        bp: {
          bg:     "#090714",  // deep background
          mid:    "#0d0b1e",  // slightly lighter bg / card bg
          surface: "var(--bp-surface-1)",
          "surface-raised": "var(--bp-surface-2)",
          "border-subtle": "var(--bp-border-subtle)",
          "text-muted": "var(--bp-text-muted)",
          danger: "var(--bp-danger)",
          accent: "#f29a0b",  // amber — primary CTA / highlights
          "accent-foreground": "var(--bp-accent-foreground)",
          win:    "#5eead4",  // teal — win states
          lose:   "#ff5d73",  // red — loss / danger
          text:   "#f4f1ff",  // primary text
        },
      },

      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        row: "var(--bp-radius-row)",
        hero: "var(--bp-radius-hero)",
      },
      boxShadow: {
        "bp-accent": "var(--bp-accent-shadow)",
        "bp-card": "var(--bp-card-shadow)",
      },

      // ── BetPulse font families ────────────────────────────────────────────
      fontFamily: {
        "bp-mono": ['"JetBrains Mono"', '"Fira Code"', "monospace"],
        "bp-ui":   ["Inter", "system-ui", "sans-serif"],
      },

      // ── Keyframes / animations ────────────────────────────────────────────
      keyframes: {
        "bp-shimmer": {
          "0%":   { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition:  "200% center" },
        },
        "bp-float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-4px)" },
        },
      },
      animation: {
        "bp-shimmer": "bp-shimmer 3s linear infinite",
        "bp-float":   "bp-float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
