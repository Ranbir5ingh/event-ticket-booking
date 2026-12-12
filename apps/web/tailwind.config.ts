import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF6EE",
        paperdeep: "#F1EAD9",
        card: "#FFFFFF",
        ink: "#1B1712",
        inksoft: "#6B6257",
        lime: "#A3E635",
        hl: "#FFD02F",
        hotpink: "#FF4D8D",
        sky: "#38BDF8",
        grape: "#8B5CF6",
        risk: "#FF3B30",
        line: "rgba(27,23,18,0.14)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        hand: ["var(--font-hand)", "cursive"],
      },
      maxWidth: { page: "76rem" },
      boxShadow: {
        sticker: "5px 5px 0 #1B1712",
        "sticker-sm": "3px 3px 0 #1B1712",
        "sticker-lg": "8px 8px 0 #1B1712",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
