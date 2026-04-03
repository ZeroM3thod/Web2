import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#1c1c1c",
        cream: "#f6f1e9",
        parchment: "#ede7da",
        gold: {
          DEFAULT: "#b8935a",
          light: "#d4aa72",
          dark: "#9a7a47",
        },
        sage: {
          DEFAULT: "#4a6741",
          light: "#6a8c60",
        },
        charcoal: "#2e2e2e",
        surface: "#faf7f2",
      },
      borderColor: {
        DEFAULT: "rgba(184,147,90,0.18)",
      },
      animation: {
        livePulse: "livePulse 1.8s ease-in-out infinite",
        blink: "blink 1.8s ease-in-out infinite",
        scroll: "scroll 25s linear infinite",
        spin: "spin 0.7s linear infinite",
        fadeUp: "fadeUp 0.55s ease both",
      },
      keyframes: {
        livePulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        scroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "none" },
        },
      },
    },
  },
  plugins: [],
};

export default config;