/** @type {import('tailwindcss').Config} */
// ธีม "Mellow Roast": โทนครีม-น้ำตาลเอสเปรสโซ่-ส้มดินเผา-เขียวเสจ
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { DEFAULT: '#fbf6ee', deep: '#f3e9da' },
        espresso: { DEFAULT: '#3b2a22', soft: '#6b5448' },
        clay: { DEFAULT: '#d9714a', dark: '#b85a37', soft: '#fbe3d8' },
        sage: { DEFAULT: '#7f9f80', soft: '#e3ece1' },
        sand: '#e9dcc8',
      },
      fontFamily: { sans: ['Prompt', 'system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 6px 20px -8px rgba(59, 42, 34, 0.25)' },
      borderRadius: { blob: '28px' },
    },
  },
  plugins: [],
}
