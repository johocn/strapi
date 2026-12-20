/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{vue,ts}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Noto Sans", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR", "system-ui", "sans-serif"],
        display: ["Noto Sans", "Noto Sans SC", "Noto Sans JP", "Noto Sans KR", "system-ui", "sans-serif"],
      },
      colors: {
        ice: {
          50: "#F5F9FF",
          100: "#E6F1FF",
          200: "#C7DEFF",
          400: "#7FB2FF",
          500: "#1E63E9",
          600: "#12408F",
          700: "#0A2A66",
          800: "#081F4D",
          900: "#081326",
        },
        aurora: "#4FD1FF",
        energy: "#FF6A3D",
        gold: "#F5C34B",
        ink: "#0A1B33",
        muted: "#4A5B72",
        canvas: "#F5F9FF",
        ok: "#16A34A",
        warn: "#E23B3B",
      },
      boxShadow: {
        glass: "0 18px 48px -24px rgba(8, 19, 38, 0.45)",
        lift: "0 24px 60px -28px rgba(30, 99, 233, 0.55)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 600ms cubic-bezier(0.22, 1, 0.36, 1) both",
        float: "float 7s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
