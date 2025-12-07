/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Rose-Burgundy Theme
        'rose-burgundy': {
          primary: '#A83255',
          accent: '#F2C1C7',
          light: '#FDF2F7',
          dark: '#6B1B35',
        },
        // Light Theme
        'light': {
          primary: '#F5F5F5',
          accent: '#E0E0E0',
          text: '#1A1A1A',
        }
      },
      fontFamily: {
        'persian': ['Vazir', 'system-ui', 'sans-serif'],
      },
      direction: ['rtl', 'ltr'],
    },
  },
  plugins: [],
}
