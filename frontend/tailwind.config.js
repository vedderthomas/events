/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // UWV gebruikt UWVWerk (proprietary). Verdana is hun fallback.
        sans: [
          "Verdana",
          "Geneva",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      colors: {
        ink: {
          50:  "#f5f5f5",
          100: "#efefef",
          200: "#e7e7e4",
          300: "#d9d9d9",
          400: "#999999",
          500: "#676761",
          600: "#4c4c48",
          700: "#363636",
          800: "#252525",
          900: "#191919",
          950: "#121212",
        },
        brand: {
          // UWV palette — tokens uit beagle.css
          50:  "#e9f4fb",   // --color-brand-primary-light
          100: "#D7EFFE",   // --background-information
          200: "#a8d4f5",   // tussenliggend
          300: "#5da6ff",   // --autocomplete-suggest-background-hover (light tint)
          400: "#42ADFF",   // --background-prominent (sky)
          500: "#0078D2",   // ⭐ UWV primary — brand, action, button, link
          600: "#0062AD",   // --text-alert-information-text (darker)
          700: "#154579",   // --color-brand-primary-dark
          800: "#003282",   // --text-heading-secondary, --background-dark-bluey
          900: "#001F7A",   // --background-strong, very deep navy
        },
        accent: {
          // UWV-geel — uit logo en focus/warning tokens
          50:  "#FFF7DD",
          100: "#FFF0CC",  // --background-status-medium / --background-alert-warning
          200: "#FCE1BF",  // --background-secondary / --background-accent
          400: "#FFCB47",
          500: "#F9B000",  // --background-status-medium darker / --border-focus
          600: "#D89500",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0,31,122,0.06), 0 2px 8px rgba(0,31,122,0.04)",
        lift: "0 2px 4px rgba(0,31,122,0.06), 0 8px 20px rgba(0,31,122,0.10)",
        glow: "0 8px 24px -8px rgba(0,50,130,0.45)",
      },
      borderRadius: {
        // UWV is FLAT — geen rounded-xl/2xl
        none: "0",
        sm: "2px",
        DEFAULT: "2px",
        md: "4px",
        lg: "4px",
        xl: "4px",
        "2xl": "4px",
        "3xl": "4px",
        full: "9999px",
      },
      keyframes: {
        "fade-in": { "0%": { opacity: 0, transform: "translateY(8px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        "scale-in": { "0%": { opacity: 0, transform: "scale(0.96)" }, "100%": { opacity: 1, transform: "scale(1)" } },
      },
      animation: {
        "fade-in": "fade-in 240ms cubic-bezier(0.4,0,0.2,1)",
        "scale-in": "scale-in 200ms cubic-bezier(0.4,0,0.2,1)",
      },
    },
  },
  plugins: [],
};
