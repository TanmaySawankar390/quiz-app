module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef6ff",
          100: "#d9eefe",
          200: "#b6dcfd",
          300: "#86c4fb",
          400: "#55a6f7",
          500: "#338af0",
          600: "#246ed4",
          700: "#1f59ac",
          800: "#1f4a89",
          900: "#1f3e70"
        }
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        fadeScale: {
          "0%": { opacity: "0", transform: "translateY(6px) scale(0.985)", filter: "blur(2px)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)", filter: "blur(0px)" }
        }
      },
      animation: {
        "fade-in-up": "fadeInUp 350ms ease-out",
        "fade-in": "fadeIn 300ms ease-out",
        "fade-scale": "fadeScale 250ms ease-out"
      }
    }
  },
  plugins: []
};
