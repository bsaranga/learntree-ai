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
      xs: ['8px', '8px'],
      sm: ['10px', '12px'],
      base: ['12px', '16px'],
      lg: ['14px', '20px'],
      xl: ['16px', '24px'],
      '2xl': ['18px', '28px'],
      '3xl': ['20px', '32px'],
      '4xl': ['22px', '36px'],
      '5xl': ['24px', '40px'],
      '6xl': ['26px', '44px'],
      '7xl': ['28px', '48px'],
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

