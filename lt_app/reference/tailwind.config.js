/** @type {import('tailwindcss').Config} */
module.exports = {
  corePlugins: {
    preflight: false,
  },
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      "learntree": ['Inter', 'sans-serif']
    },
    extend: {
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

