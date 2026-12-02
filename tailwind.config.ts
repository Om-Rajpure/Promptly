import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        os7: {
          primary: "#C65D25",
          "primary-hover": "#A94B1C",
          "primary-ink": "#A94B1C",
          "primary-btn": "#B24C18",
          accent: "#E9A66B",
          background: "#FAF8F5",
          "background-warm": "#F1ECE5",
          "surface-warm": "#F8F4EE",
          surface: "#FFFFFF",
          dark: "#202020",
          "dark-elevated": "#2A2927",
          text: "#202020",
          "text-secondary": "#716A63",
          "text-inverse": "#FAF8F5",
          border: "#E8E3DD"
        }
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "Manrope", "system-ui", "-apple-system", "sans-serif"],
        hero: [
          "var(--font-hero-serif)",
          "Playfair Display",
          "Georgia",
          "Cambria",
          "serif"
        ],
        mono: [
          "var(--font-jetbrains-mono)",
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "monospace"
        ]
      }
    }
  },
  plugins: []
};

export default config;
