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
        brand: {
          50: "#fff8f1",
          100: "#feecdc",
          200: "#fcd9bd",
          300: "#fdba8c",
          400: "#ff8a4c",
          500: "#F47A16", // Construction Orange
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        charcoal: {
          DEFAULT: "#171717",
          900: "#171717",
          950: "#0e0e0e",
        },
        cream: {
          DEFAULT: "#FAF5EE",
          beige: "#EDE3D7",
        },
        navy: {
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617",
        }
      },
      fontFamily: {
        sans: [
          "var(--font-manrope)",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "var(--font-manrope)",
          "var(--font-jakarta)",
          "var(--font-inter)",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
