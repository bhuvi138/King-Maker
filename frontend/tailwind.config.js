/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        console: {
          bg: "#0a0e12",
          panel: "#11161c",
          panel2: "#161c24",
          border: "#232b35",
          muted: "#6b7885",
        },
        signal: {
          cyan: "#4dd8e6",
          amber: "#e6a94d",
          red: "#e6534d",
          green: "#4de68a",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px -4px rgba(77, 216, 230, 0.35)",
      },
    },
  },
  plugins: [],
};
