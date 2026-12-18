/** @type {import('tailwindcss').Config} */
// ธีม "Mellow Roast" แบบโรงคั่วเล็กๆ: กระดาษอุ่น หมึกเข้ม สีส้มคั่วเป็นสีเน้นสีเดียว
// สีอ่านจากตัวแปร CSS (src/index.css) → โหมดมืดสลับค่าทั้งแอปด้วยคลาส .dark
// roast / paper = พื้นเข้ม + ตัวหนังสือบนพื้นเข้ม (คงที่ ไม่กลับสีในโหมดมืด)
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        white: v('white'),
        cream: { DEFAULT: v('cream'), deep: v('cream-deep') },
        espresso: { DEFAULT: v('espresso'), soft: v('espresso-soft') },
        clay: { DEFAULT: v('clay'), dark: v('clay-dark'), soft: v('clay-soft') },
        sage: { DEFAULT: v('sage'), soft: v('sage-soft') },
        sand: v('sand'),
        roast: v('roast'),
        paper: '#f2ece2',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'],
        display: ['"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'], // ใช้ฟอนต์เดียวทั้งแอป
      },
      boxShadow: {
        soft: '0 0 0 1px rgb(var(--c-espresso) / 0.07), 0 1px 2px rgb(var(--c-espresso) / 0.04)',
        lift: '0 18px 40px -18px rgba(0, 0, 0, 0.4)',
      },
      borderRadius: { blob: '18px', '3xl': '18px', '2xl': '14px', xl: '10px' },
      letterSpacing: { caps: '0.14em' },
      keyframes: {
        'page-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'sheet-in': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'rise': { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'none' } },
        'bump': { '0%': { transform: 'scale(1)' }, '35%': { transform: 'scale(1.18)' }, '100%': { transform: 'scale(1)' } },
        'float': { '0%,100%': { transform: 'translateY(0) rotate(0deg)' }, '50%': { transform: 'translateY(-8px) rotate(3deg)' } },
        'toast-in': { from: { opacity: 0, transform: 'translateY(-12px) scale(.96)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'page-in': 'page-in .38s cubic-bezier(.2,.8,.2,1) backwards',
        'sheet-in': 'sheet-in .42s cubic-bezier(.2,.9,.25,1) both',
        'fade-in': 'fade-in .3s ease-out both',
        'rise': 'rise .5s cubic-bezier(.2,.8,.2,1) both',
        'bump': 'bump .45s cubic-bezier(.3,1.6,.5,1)',
        'float': 'float 7s ease-in-out infinite',
        'toast-in': 'toast-in .32s cubic-bezier(.2,.9,.3,1.2) both',
      },
    },
  },
  plugins: [],
}
