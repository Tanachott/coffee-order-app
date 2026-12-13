import { supabase } from './supabase'
import type { PaymentStatus } from '../data'

const MAX = 4 * 1024 * 1024

/** ย่อรูปถ้าใหญ่เกิน 4MB (รูปถ่ายจากกล้อง) ให้ส่งตรวจได้ */
export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= MAX * 0.9 && /image\/(jpeg|png|webp|gif)/.test(file.type)) return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('ย่อรูปไม่ได้'))), 'image/jpeg', 0.85))
  return new File([blob], 'slip.jpg', { type: 'image/jpeg' })
}

export type SlipResult = { payment_status: PaymentStatus; note: string }

/** ส่งสลิปให้ Edge Function ตรวจ (คีย์บริการตรวจสลิปอยู่ฝั่งเซิร์ฟเวอร์เท่านั้น) */
export async function submitSlip(orderId: string, file: File, demo: boolean): Promise<SlipResult> {
  if (!supabase) throw new Error('ยังไม่ได้เชื่อมฐานข้อมูล')
  const body = new FormData()
  body.append('order_id', orderId)
  body.append('slip', await shrinkImage(file))
  const { data, error } = await supabase.functions.invoke('verify-slip', { body })
  if (!error) return data as SlipResult
  // อ่านข้อความผิดพลาดจากฟังก์ชัน (เช่น ส่งเกินจำนวนครั้ง)
  let message = ''
  try { message = (await (error as { context?: Response }).context?.json())?.error ?? '' } catch { /* ignore */ }
  if (message) throw new Error(message)
  // ร้านเดโมที่ยังไม่ได้ติดตั้งฟังก์ชัน: จำลองผลด้วยฐานข้อมูลแทน
  if (demo) {
    const r = await supabase.rpc('demo_verify_slip', { p_id: orderId })
    if (r.error) throw new Error(r.error.message)
    return { payment_status: 'paid', note: 'เดโม: จำลองการตรวจสลิปผ่าน' }
  }
  throw new Error('ส่งสลิปไม่สำเร็จ ลองใหม่อีกครั้ง หรือแสดงสลิปให้พนักงาน')
}
