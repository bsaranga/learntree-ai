const baseFontSize = 14;
const baseLineHeight = 1.1

function getFontSize(x) {
  return `${(Math.round(2*x + baseFontSize))/baseFontSize}rem`
}

function getLineHeight(x) {
  return `${baseLineHeight * Number.parseFloat(getFontSize(x).slice(0,-3))}`
}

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
    fontSize: {
      xs: [getFontSize(-2), getLineHeight(-2)],
      sm: [getFontSize(-1), getLineHeight(-1)],
      base: [getFontSize(0), getLineHeight(0)],
      lg: [getFontSize(1), getLineHeight(1)],
      xl: [getFontSize(2), getLineHeight(2)],
      '2xl': [getFontSize(3), getLineHeight(3)],
      '3xl': [getFontSize(4), getLineHeight(4)],
      '4xl': [getFontSize(5), getLineHeight(5)],
      '5xl': [getFontSize(6), getLineHeight(6)],
      '6xl': [getFontSize(7), getLineHeight(7)],
      '7xl': [getFontSize(8), getLineHeight(8)],
    },
    extend: {
      colors: {
        folly: {
          1: "#FA97A4",
          2: "#F66B7E",
          base: "#F1485F",
          3: "#E1203B",
          4: "#B10C23"
        }
      },
    },
  },
  plugins: [],
}

