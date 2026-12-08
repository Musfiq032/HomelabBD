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
        arial: ["Arial", "sans-serif"], // Add custom font family
        timesNewRoman: ["Times New Roman", "Times", "serif"],
      },
      colors: {
        // primary: "#007BFF",
        primary: "#2086c8",
        "primary-dark": "#1964b0",
        // primary: "#0096C7",
        // "primary-dark": "#0077A8",
        // primary: "#007BFF",
        // "primary-dark": "#006AE6",
        textPrimary: "#18181B",
        textSecondary: "#64728F",
        secondary: "#1e40af",
        accent: "#3b82f6",
        teal: "#0d9488",
        light: "#f0f9ff",
      },
      container: {
        center: true,
      },
      keyframes: {
        shake: {
          "0%, 100%": { opacity: "1", transform: "translateX(0)" },
          "25%": { transform: "translateX(-5px)" },
          "50%": { opacity: "0.5", transform: "translateX(5px)" },
          "75%": { transform: "translateX(-5px)" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scaleX(1) scaleY(1)" }, // Slightly smaller on X-axis, normal on Y-axis
          "50%": { transform: "scaleX(1.05) scaleY(1.2)" }, // Larger on both axes, more prominent on Y-axis
        },
        marquee: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-100%)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        shake: "shake 0.8s ease-in-out infinite",
        heartbeat: "heartbeat 2s ease-in-out infinite",
        marquee: "marquee 20s linear infinite",
        shimmer: "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;
