/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        coffee: {
          50: "#faf7f2",
          100: "#f4eadf",
          200: "#e8d3b4",
          300: "#d9b892",
          400: "#c28d5e",
          500: "#a86e40",
          600: "#8b5733",
          700: "#6d4329",
          800: "#4f3120",
          900: "#2b1a12",
        },
        cream: "#f7f1e8",
        latte: "#ede1d2",
        sage: "#6f8f7b",
        emerald: "#1e8e6a",
        ink: "#1d2423",
      },
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 20px 60px rgba(61, 44, 28, 0.16)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      backgroundImage: {
        "hero-grid":
          "radial-gradient(circle at top right, rgba(111,143,123,0.3), transparent 32%), radial-gradient(circle at bottom left, rgba(194,141,94,0.24), transparent 28%)",
      },
    },
  },
  plugins: [],
};
