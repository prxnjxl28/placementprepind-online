import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark emerald site-wide: near-black green canvas, raised
        // emerald surfaces, ivory ink, brass accent, green hairlines.
        canvas: "#0A1E15",
        surface: "#122B20",
        ink: {
          DEFAULT: "#FAF7F1",
          muted: "#C9D4CC",
          subtle: "#9DB3A6",
        },
        brand: {
          50: "#14382A",
          100: "#1B4634",
          200: "#7FC8A9",
          300: "#5FBF97",
          500: "#2FBF8F",
          600: "#159A73",
          700: "#0E8563",
          800: "#0B6B4F",
          900: "#084C38",
        },
        saffron: {
          50: "#2A2113",
          100: "#3A2E18",
          500: "#D8B36A",
          600: "#C9A355",
          700: "#D8B36A",
        },
        border: "#1E4231",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.375rem",
        "3xl": "1.875rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0, 0, 0, 0.25), 0 16px 36px -20px rgba(0, 0, 0, 0.5)",
        card: "0 1px 3px rgba(0, 0, 0, 0.3), 0 28px 56px -28px rgba(0, 0, 0, 0.6)",
      },
    },
  },
  plugins: [],
};

export default config;
