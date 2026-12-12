# Mellow Roast — เว็บสั่งกาแฟ (mobile-first)

เว็บแอปสั่งกาแฟหน้าตาแบบแอปมือถือ: หน้าแรก, เมนู, สะสมแต้ม, โปรไฟล์ + ตะกร้าสินค้า

**Stack:** React 18 + TypeScript + Vite + Tailwind CSS + Supabase (ฐานข้อมูล/ล็อกอิน/Realtime) + lucide-react icons, ฟอนต์ Prompt

## เริ่มใช้งาน

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # ได้ไฟล์ใน dist/
```

## โครงสร้าง

```
supabase/
  schema.sql       ← ตาราง, สิทธิ์ (RLS), ฟังก์ชันสั่งซื้อ — รันใน Supabase SQL Editor
  seed.sql         ← เมนูตั้งต้น
  demo.sql         ← โหมดเดโมสำหรับโชว์ผลงาน (บัญชีเดโม + รีเซ็ตทุกชั่วโมง)
src/
  admin/           ← ระบบหลังร้าน (#/admin): ออเดอร์สด, เมนู, หมวด, ท็อปปิ้ง, โปรโมชัน
  menu.tsx         ← โหลดเมนูจาก Supabase (ถ้ายังไม่ตั้งค่า ใช้เมนูสำรองใน data.ts)
  data.ts          ← ชื่อร้าน, หมวดหมู่, เมนู, ราคา, ท็อปปิ้ง, โค้ดส่วนลด (แก้ที่นี่ที่เดียว)
  store.tsx        ← state ของแอป (ยอดเงิน, คะแนน, แสตมป์, ตะกร้า) เก็บใน localStorage
  pages/           ← Home, Menu, Cart, Rewards, Account
  components/      ← BottomNav (แถบลอย), Drink (รูปเครื่องดื่ม SVG), TopBar, Toast
```

## ฟีเจอร์ที่ใช้งานได้

- หน้าแรก: คำทักทายตามเวลา, การ์ดยอดเงิน/แสตมป์/คะแนน, แบนเนอร์โปรโมชัน, การ์ด รับเอง / ส่งถึงบ้าน, โปรโมชันเลื่อนแนวนอน, เมนูแนะนำ
- เมนู: สลับรับสินค้า/จัดส่ง, เลือกสาขา, ค้นหา, ชิปหมวดหมู่, แตะเมนูเพื่อเลือก ความหวาน / น้ำแข็ง (รวมแยกน้ำแข็ง) / ท็อปปิ้ง / จำนวน / หมายเหตุ
- ตะกร้า: แสดงตัวเลือกของแต่ละแก้ว, เพิ่ม/ลดจำนวน, โค้ดส่วนลด `MELLOW20`, ชำระด้วยวอลเล็ต (ได้แสตมป์ + คะแนน)
- รางวัล: เช็คอินรายวัน 7 วัน, แลกคะแนน, รางวัลของฉัน
- บัญชี: แก้ชื่อ, เติมเงิน (ตัวอย่าง), เมนูตั้งค่าต่างๆ

> รูปสินค้าเป็น SVG ตัวอย่าง — เปลี่ยนเป็นรูปจริงได้โดยวางไฟล์ใน `public/` แล้วแก้ `Drink` หรือ `data.ts`

## Deploy

push เข้า `main` แล้ว GitHub Actions (`.github/workflows/deploy.yml`) จะ build และ deploy ขึ้น GitHub Pages ให้อัตโนมัติ
(ต้องเปิด Settings → Pages → Source: **GitHub Actions** หนึ่งครั้ง)

## ท็อปปิ้งแต่ละเมนู

- ท็อปปิ้งทั้งหมดอยู่ใน `toppings` ใน `src/data.ts`
- แต่ละหมวดมีท็อปปิ้งตั้งต้นใน `categoryToppings` (เช่น กาแฟ: เพิ่มช็อต, นมโอ๊ต, ไซรัป)
- เมนูไหนอยากต่างจากหมวด ให้ใส่ `toppings: ['jelly', 'mint']` ที่สินค้านั้น
- เบเกอรี่จะไม่มีตัวเลือกความหวาน/น้ำแข็ง, เมนูร้อนจะไม่มีตัวเลือกน้ำแข็ง
- ความหวานและน้ำแข็งที่เลือกล่าสุดจะถูกจำไว้เป็นค่าเริ่มต้นของแก้วถัดไป

## ตั้งค่าระบบหลังร้าน (Supabase)

ถ้ายังไม่ตั้งค่า เว็บจะทำงานแบบ "โหมดทดลอง" (เมนูจาก `src/data.ts`, ออเดอร์เก็บในเครื่องลูกค้า)

1. สมัคร/เข้า https://supabase.com → **New project** (Region: Southeast Asia (Singapore)) ตั้งรหัสผ่านฐานข้อมูลแล้วจดไว้
2. เมนูซ้าย **SQL Editor** → New query → วางทั้งไฟล์ `supabase/schema.sql` → **Run**
3. New query อีกอัน → วาง `supabase/seed.sql` → **Run** (ได้เมนูตั้งต้น)
4. **Authentication → Users → Add user → Create new user** ใส่อีเมล/รหัสผ่านของผู้จัดการ ติ๊ก *Auto Confirm User*
5. กลับไป **SQL Editor** รัน (เปลี่ยนอีเมลเป็นของผู้จัดการ):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'อีเมลผู้จัดการ';
   ```
6. (แนะนำ) **Authentication → Sign In / Providers** ปิด *Allow new users to sign up*
7. **Project Settings → API Keys / Data API** คัดลอก *Project URL* และ *anon / publishable key*
8. GitHub repo → **Settings → Secrets and variables → Actions → New repository secret** เพิ่ม 2 ตัว:
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon/publishable key
9. **Actions → Deploy to GitHub Pages → Run workflow** (หรือ push ใหม่) แล้วเข้า `…/#/admin` เพื่อล็อกอิน

> anon key เป็นคีย์สาธารณะ ใช้ในเว็บได้ปลอดภัย สิทธิ์จริงคุมด้วย RLS ใน `schema.sql` (ลูกค้าแก้เมนู/ราคาไม่ได้ ราคาออเดอร์คำนวณใหม่ที่ฐานข้อมูล) — **ห้าม** ใส่ service_role key ในเว็บ

ทดสอบบนเครื่อง: สร้างไฟล์ `.env.local` ตาม `.env.example` แล้ว `npm run dev`

## โหมดเดโม (สำหรับโชว์ผลงาน)

- `#/showcase` — หน้าโชว์คู่: มือถือลูกค้า + จอผู้จัดการ ลองสั่งแล้วออเดอร์เด้งให้เห็นทันที
- `#/admin` มีปุ่ม **ลองเข้าหน้าผู้จัดการ (เดโม)** (บัญชี `demo@mellowroast.app` / `mellowdemo`)
- บัญชีเดโม: แก้เมนู/ราคา/ของหมด/รับออเดอร์ได้ แต่ **ลบข้อมูลไม่ได้**, เพิ่มข้อมูลได้จำกัด, เปลี่ยนรหัสผ่าน/อีเมลไม่ได้
- ข้อมูลทั้งหมดรีเซ็ตกลับเป็นเมนูตั้งต้น + ออเดอร์ตัวอย่าง 3 รายการ **ทุกต้นชั่วโมง** (pg_cron)
- กันสแปม: ร้านเดโมรับออเดอร์ได้ไม่เกิน 30 ออเดอร์ต่อ 10 นาที

ตั้งค่า (ทำหลังขั้นตอนด้านบน):
1. **Authentication → Users → Add user**: อีเมล `demo@mellowroast.app` รหัส `mellowdemo` ติ๊ก *Auto Confirm User*
2. **SQL Editor** → วางไฟล์ `supabase/demo.sql` → **Run** (ถ้าขึ้น error เรื่อง pg_cron ให้ไปที่ **Database → Extensions** เปิด `pg_cron` แล้วรันใหม่)

ส่งงานให้ร้านจริง: ไม่ต้องรัน `demo.sql` และตั้ง secret `VITE_DEMO=false` เพื่อซ่อนปุ่มเดโม
