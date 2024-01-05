/** @type {import('tailwindcss').Config} */
export default {
  corePlugins: {
    preflight: true,
  },
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['Inter', 'sans-serif'],
    },
    extend: {
      fontFamily: {
        "learntree": ['Inter', 'sans-serif']
      },
      colors: {
        "coral-pink": '#E7937D',
        "bittersweet": "#F26466",
        "folly": "#F1485F",
        "amaranth-purple": "#B41756",
        "violet": "#511A42"
      },
    },
  },
  plugins: [],
}

