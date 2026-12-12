import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' → ใช้ได้ทั้งบน GitHub Pages (โฟลเดอร์ย่อย) และ Vercel
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { host: true, port: 5173 },
})
