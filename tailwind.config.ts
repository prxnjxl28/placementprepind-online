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
        // Warm ivory canvas, near-black green-tinted ink,
        // deep emerald brand, brass (saffron) accent, hairline warm borders.
        canvas: "#FAF7F1",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#161A17",
          muted: "#4E5851",
          subtle: "#75807A",
        },
        brand: {
          50: "#EEF6F1",
          100: "#DCEEE3",
          200: "#B9DCC9",
          500: "#159A73",
          600: "#0E8563",
          700: "#0B6B4F",
          800: "#084C38",
          900: "#063626",
        },
        saffron: {
          50: "#FBF6EC",
          100: "#F3E8D2",
          500: "#B98A44",
          600: "#A2763A",
          700: "#85602E",
        },
        border: "#E7E0D2",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.375rem",
        "3xl": "1.875rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(22, 26, 23, 0.03), 0 16px 36px -20px rgba(22, 26, 23, 0.14)",
        card: "0 1px 3px rgba(22, 26, 23, 0.04), 0 28px 56px -28px rgba(8, 76, 56, 0.2)",
      },
    },
  },
  plugins: [],
};

export default config;
