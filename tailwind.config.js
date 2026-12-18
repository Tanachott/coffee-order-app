/** @type {import('tailwindcss').Config} */
// ธีม "Mellow Roast" แบบโรงคั่วเล็กๆ: กระดาษอุ่น หมึกเข้ม สีส้มคั่วเป็นสีเน้นสีเดียว
// ชื่อสีเดิม (cream / espresso / clay / sage / sand) คงไว้ ทั้งแอปและหลังร้านจึงเปลี่ยนตามกันหมด
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        white: '#fbf8f2',                                  // การ์ด (ขาวนวล ไม่ขาวจ้า)
        cream: { DEFAULT: '#f2ece2', deep: '#e7dfd1' },    // กระดาษ / โอ๊ต
        espresso: { DEFAULT: '#1f1b16', soft: '#6f665b' }, // หมึก
        clay: { DEFAULT: '#bf5a30', dark: '#9b4423', soft: '#f1dfd3' }, // ส้มคั่ว (สีเน้น)
        sage: { DEFAULT: '#56704f', soft: '#dfe6d9' },     // เขียวใบชา (สถานะสำเร็จ)
        sand: '#d8cebe',                                   // เส้นบาง
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'],
        display: ['"IBM Plex Sans Thai"', 'system-ui', 'sans-serif'], // ใช้ฟอนต์เดียวทั้งแอป
      },
      boxShadow: {
        soft: '0 0 0 1px rgba(31, 27, 22, 0.07), 0 1px 2px rgba(31, 27, 22, 0.04)',
        lift: '0 18px 40px -18px rgba(31, 27, 22, 0.35)',
      },
      borderRadius: { blob: '18px', '3xl': '18px', '2xl': '14px', xl: '10px' },
      letterSpacing: { caps: '0.14em' },
    },
  },
  plugins: [],
}
