import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette
        teal: {
          DEFAULT: "#0F766E",
          50: "#effcf9",
          100: "#c9f5ec",
          200: "#98e9db",
          300: "#5fd6c5",
          400: "#33bbab",
          500: "#199e90",
          600: "#0F766E",
          700: "#0e5f5a",
          800: "#104b48",
          900: "#123f3d",
        },
        orange: {
          DEFAULT: "#F97316",
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#F97316",
          600: "#ea580c",
          700: "#c2410c",
        },
        sky: {
          DEFAULT: "#38BDF8",
        },
        ink: {
          950: "#0a0f14",
          900: "#0d141b",
          850: "#111a23",
          800: "#16212c",
          700: "#1e2c39",
          600: "#2a3b4c",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(15,118,110,0.45)",
        "glow-orange": "0 0 40px -10px rgba(249,115,22,0.45)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
