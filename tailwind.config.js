/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{js,jsx}", "./src/components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        throttle: {
          orange: "#FF6600",
          "signal-red": "#E10600",
          "signal-off": "#2A2A2A",
          "loading-black": "#0A0A0A",
          ink: "#1E1E1E",
          cream: "#F5F5F4",
          line: "#D9D9D7",
          grey: "#575757",
        },
      },
      fontFamily: { archivo: ["var(--font-archivo)", "sans-serif"] },
      fontSize: {
        hero: ["clamp(2.25rem, 6vw, 5.5rem)", { lineHeight: "1.02", letterSpacing: "-0.025em" }],
        h1: ["clamp(2rem, 4.7vw, 4.25rem)", { lineHeight: "1.05", letterSpacing: "-0.025em" }],
        h2: ["clamp(1.5rem, 3.5vw, 2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        h3: ["clamp(1.125rem, 2vw, 1.5rem)", { lineHeight: "1.12", letterSpacing: "-0.015em" }],
        body: ["1rem", "1.55"],
        small: ["0.875rem", "1.5"],
        label: ["0.75rem", { lineHeight: "1.35", letterSpacing: "0.08em" }],
      },
      maxWidth: { site: "90rem" },
    },
  },
  plugins: [],
};
