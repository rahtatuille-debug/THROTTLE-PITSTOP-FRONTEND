/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/app/**/*.{js,jsx}", "./src/components/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      "brand-orange": "#FF6600",
      "brand-black": "#0A0A0A",
      "grey-900": "#141414",
      "grey-800": "#1C1C1C",
      "grey-700": "#2A2A2A",
      "grey-secondary": "#B3B3B3",
      white: "#FFFFFF",
      "signal-red": "#E10600",
      // Transitional aliases while each surface is migrated in order.
      black: "#0A0A0A",
      throttle: {
        orange: "#FF6600",
        "signal-red": "#E10600",
        "signal-off": "#2A2A2A",
        "loading-black": "#0A0A0A",
        ink: "#0A0A0A",
        cream: "#141414",
        line: "#2A2A2A",
        grey: "#B3B3B3",
      },
    },
    extend: {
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
