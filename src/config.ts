// โหมดเดโมสำหรับโชว์ผลงาน — ปิดได้โดยตั้ง secret VITE_DEMO=false ตอนส่งงานให้ร้านจริง
export const DEMO = {
  enabled: import.meta.env.VITE_DEMO !== 'false',
  ownerEmail: 'demo-owner@mellowroast.app',
  staffEmail: 'demo-staff@mellowroast.app',
  password: 'mellowdemo', // ต้องตรงกับ demo_password() ใน supabase/demo.sql
}
