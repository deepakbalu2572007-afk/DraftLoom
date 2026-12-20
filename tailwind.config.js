/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        figma: {
          blue: '#0D99FF',
          'blue-hover': '#0B8CE9',
          purple: '#9747FF',
          green: '#14AE5C',
          guide: '#F24822',
        },
      },
    },
  },
  plugins: [],
};
