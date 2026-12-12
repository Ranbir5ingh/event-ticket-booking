import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#0b1020", soft: "#141a2e" },
        brand: { DEFAULT: "#6366f1", 600: "#4f46e5", 400: "#818cf8" },
        accent: "#22d3ee",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      boxShadow: { glow: "0 10px 40px -10px rgba(99,102,241,0.5)" },
    },
  },
  plugins: [],
};
export default config;
