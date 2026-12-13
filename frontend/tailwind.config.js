/** @type {import('tailwindcss').Config} */
import defaultTheme from "tailwindcss/defaultTheme";

export default {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      fontFamily: {
        serif: ["Space Grotesk", "system-ui", ...defaultTheme.fontFamily.sans],
        sans: ["IBM Plex Sans", "system-ui", ...defaultTheme.fontFamily.sans],
        mono: ["JetBrains Mono", ...defaultTheme.fontFamily.mono],
      },
      colors: {
        border: "var(--ui-hairline)",
        "border-strong": "var(--ui-hairline-strong)",
        input: "var(--ui-hairline-strong)",
        ring: "var(--ui-vermilion)",
        background: "var(--ui-canvas)",
        foreground: "var(--ui-text)",
        surface: "var(--ui-surface)",
        "surface-raised": "var(--ui-raised)",
        "surface-deep": "var(--ui-sunken)",
        card: {
          DEFAULT: "var(--ui-surface)",
          foreground: "var(--ui-text)",
        },
        popover: {
          DEFAULT: "var(--ui-raised)",
          foreground: "var(--ui-text)",
        },
        muted: {
          DEFAULT: "var(--ui-raised)",
          foreground: "var(--ui-text-muted)",
        },
        primary: {
          DEFAULT: "var(--ui-vermilion)",
          foreground: "#04140D",
          text: "var(--ui-accent-text)",
        },
        secondary: {
          DEFAULT: "var(--ui-raised)",
          foreground: "var(--ui-text)",
        },
        cool: {
          DEFAULT: "var(--ui-venous)",
        },
        ok: {
          DEFAULT: "var(--ui-verdigris)",
        },
        success: {
          DEFAULT: "var(--ui-verdigris)",
          foreground: "#04140D",
        },
        warning: {
          DEFAULT: "var(--ui-amber)",
          foreground: "#04140D",
        },
        destructive: {
          DEFAULT: "var(--ui-signal)",
          foreground: "#ECF5F0",
        },
        ui: {
          canvas: "var(--ui-canvas)",
          surface: "var(--ui-surface)",
          raised: "var(--ui-raised)",
          sunken: "var(--ui-sunken)",
          hairline: "var(--ui-hairline)",
          "hairline-strong": "var(--ui-hairline-strong)",
          text: "var(--ui-text)",
          "text-secondary": "var(--ui-text-secondary)",
          "text-muted": "var(--ui-text-muted)",
          vermilion: "var(--ui-vermilion)",
          saffron: "var(--ui-saffron)",
          "accent-text": "var(--ui-accent-text)",
          verdigris: "var(--ui-verdigris)",
          artery: "var(--ui-artery)",
          venous: "var(--ui-venous)",
          signal: "var(--ui-signal)",
          amber: "var(--ui-amber)",
          slate: "var(--ui-slate)",
        },
      },
      borderRadius: {
        card: "var(--radius-card)",
        control: "var(--radius-control)",
        pill: "var(--radius-pill)",
        lg: "var(--radius-card)",
        md: "var(--radius-control)",
        sm: "4px",
      },
      transitionTimingFunction: {
        instrument: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
