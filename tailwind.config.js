/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          dark:  "#081b49", // primary dark blue
          blue:  "#2f6ec1", // brand blue
          accent:"#e07050", // coral/orange
          violet:"#6845af", // violet
          mist:  "#e6e9f5", // light gray background
        },
      },
      fontFamily: {
        // English
        poppins: ["Poppins", "system-ui", "ui-sans-serif", "sans-serif"],
        // Arabic (GE SS Unique if you have it, else Tajawal as a fallback)
        gess: ["'GE SS Unique'", "Tajawal", "system-ui", "ui-sans-serif", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 8px 20px rgba(8,27,73,0.07)",
      },
    },
  },
  plugins: [],
};
