import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// ค่าจาก GitHub Secrets ตอน build (หรือไฟล์ .env.local ตอนพัฒนา)
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// ถ้ายังไม่ได้ตั้งค่า → null แล้วเว็บจะใช้เมนูสำรองในโหมดทดลอง
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
export const isLive = supabase !== null
