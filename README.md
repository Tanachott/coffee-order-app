# Bluebean Coffee — เว็บสั่งกาแฟ (mobile-first)

เว็บแอปสั่งกาแฟหน้าตาแบบแอปมือถือ: หน้าแรก, เมนู, บัตรของขวัญ, ภารกิจและรางวัล, บัญชีผู้ใช้ + ตะกร้าสินค้า

**Stack:** React 18 + TypeScript + Vite + Tailwind CSS (ชุดเดียวกับ `loan-manager/frontend`)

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
  components/      ← BottomNav, Cup (รูปแก้ว SVG), Icons, Illustrations
```

## ฟีเจอร์ที่ใช้งานได้

- หน้าแรก: คำทักทายตามเวลา, การ์ดยอดเงิน/แสตมป์/คะแนน, แบนเนอร์โปรโมชัน, ปุ่ม จัดส่ง / รับที่ร้าน
- เมนู: สลับรับสินค้า/จัดส่ง, เลือกสาขา, ค้นหา, แถบหมวดด้านซ้ายที่ไฮไลต์ตามการเลื่อน, แตะสินค้าเพื่อใส่ตะกร้า
- ตะกร้า: เพิ่ม/ลดจำนวน, โค้ดส่วนลด `BLUE30`, ชำระด้วยวอลเล็ต (ได้แสตมป์ + คะแนน)
- รางวัล: เช็คอินรายวัน 7 วัน, แลกคะแนน, รางวัลของฉัน
- บัญชี: แก้ชื่อ, เติมเงิน (ตัวอย่าง), เมนูตั้งค่าต่างๆ

> รูปสินค้าเป็น SVG ตัวอย่าง — เปลี่ยนเป็นรูปจริงได้โดยวางไฟล์ใน `public/` แล้วแก้ `Cup` หรือ `data.ts`

## Deploy

push เข้า `main` แล้ว GitHub Actions (`.github/workflows/deploy.yml`) จะ build และ deploy ขึ้น GitHub Pages ให้อัตโนมัติ
(ต้องเปิด Settings → Pages → Source: **GitHub Actions** หนึ่งครั้ง)
