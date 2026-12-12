/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#1f2a7a', dark: '#141c5c', soft: '#e4e7f5', line: '#c3c8e6' },
        sky: { DEFAULT: '#5bc0eb', soft: '#e3f5fd' },
        latte: { DEFAULT: '#b08d57', soft: '#f3ece1' },
        page: '#f4f5f9',
      },
      fontFamily: { sans: ['"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 2px 8px rgba(20, 28, 92, 0.08)' },
    },
  },
  plugins: [],
}
