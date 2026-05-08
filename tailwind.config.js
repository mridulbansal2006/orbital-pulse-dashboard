/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        body: ['"IBM Plex Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 22px 60px rgba(15, 23, 42, 0.22)",
      },
      colors: {
        aurora: {
          50: "#eef8ff",
          100: "#d9eeff",
          500: "#47a8ff",
          700: "#0e6fce",
        },
        ember: {
          500: "#ff8d5a",
        },
        moss: {
          500: "#2ec38f",
        },
        midnight: "#08111f",
        slatepanel: "#0f1a2e",
      },
    },
  },
  plugins: [],
};
