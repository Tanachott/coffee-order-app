# Mellow Roast — เว็บสั่งกาแฟ (mobile-first)

เว็บแอปสั่งกาแฟหน้าตาแบบแอปมือถือ: หน้าแรก, เมนู, สะสมแต้ม, ของขวัญ, โปรไฟล์ + ตะกร้าสินค้า

**Stack:** React 18 + TypeScript + Vite + Tailwind CSS + lucide-react icons, ฟอนต์ Prompt

## เริ่มใช้งาน

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ได้ไฟล์ใน dist/
```

## โครงสร้าง

```
src/
  data.ts          ← ชื่อร้าน, หมวดหมู่, เมนู, ราคา, โค้ดส่วนลด (แก้ที่นี่ที่เดียว)
  store.tsx        ← state ของแอป (ยอดเงิน, คะแนน, แสตมป์, ตะกร้า) เก็บใน localStorage
  pages/           ← Home, Menu, Cart, GiftCards, Rewards, Account
  components/      ← BottomNav (แถบลอย), Drink (รูปเครื่องดื่ม SVG), TopBar, Toast
```

## ฟีเจอร์ที่ใช้งานได้

- หน้าแรก: คำทักทายตามเวลา, การ์ดยอดเงิน/แสตมป์/คะแนน, แบนเนอร์โปรโมชัน, การ์ด รับเอง / ส่งถึงบ้าน, โปรโมชันเลื่อนแนวนอน, เมนูแนะนำ
- เมนู: สลับรับสินค้า/จัดส่ง, เลือกสาขา, ค้นหา, ชิปหมวดหมู่, แตะ + เพื่อใส่ตะกร้า
- ตะกร้า: เพิ่ม/ลดจำนวน, โค้ดส่วนลด `MELLOW20`, ชำระด้วยวอลเล็ต (ได้แสตมป์ + คะแนน)
- รางวัล: เช็คอินรายวัน 7 วัน, แลกคะแนน, รางวัลของฉัน
- บัญชี: แก้ชื่อ, เติมเงิน (ตัวอย่าง), เมนูตั้งค่าต่างๆ

> รูปสินค้าเป็น SVG ตัวอย่าง — เปลี่ยนเป็นรูปจริงได้โดยวางไฟล์ใน `public/` แล้วแก้ `Drink` หรือ `data.ts`

## Deploy

push เข้า `main` แล้ว GitHub Actions (`.github/workflows/deploy.yml`) จะ build และ deploy ขึ้น GitHub Pages ให้อัตโนมัติ
(ต้องเปิด Settings → Pages → Source: **GitHub Actions** หนึ่งครั้ง)
