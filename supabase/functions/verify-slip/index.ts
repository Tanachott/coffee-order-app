// Edge Function: ตรวจสลิปโอนเงิน (พร้อมเพย์) แล้วอัปเดตสถานะการชำระของออเดอร์
// - คีย์ EasySlip เก็บใน Secrets ของ Supabase (EASYSLIP_API_KEY) ไม่เคยถูกส่งไปหน้าเว็บ
// - ตรวจ: ยอดเงินตรงกับออเดอร์, บัญชีผู้รับตรงกับบัญชีที่ลงทะเบียนใน EasySlip, สลิปไม่ซ้ำ, สลิปไม่เก่ากว่าออเดอร์
// - ร้านเดโม = จำลองผ่านเสมอ (ไม่เปลืองโควตา) / ร้านจริงที่ยังไม่ตั้งคีย์ = รอพนักงานตรวจเอง
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const MAX_BYTES = 4 * 1024 * 1024
const MAX_ATTEMPTS = 5
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }

type Result = { payment_status: 'paid' | 'pending' | 'rejected'; note: string; slip_ref?: string }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405)

  let form: FormData
  try { form = await req.formData() } catch { return json({ error: 'ส่งข้อมูลไม่ถูกต้อง' }, 400) }
  const orderId = String(form.get('order_id') ?? '')
  const file = form.get('slip')
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return json({ error: 'รหัสออเดอร์ไม่ถูกต้อง' }, 400)
  if (!(file instanceof File)) return json({ error: 'กรุณาแนบรูปสลิป' }, 400)
  if (file.size > MAX_BYTES) return json({ error: 'รูปใหญ่เกิน 4MB' }, 400)
  const ext = TYPES[file.type]
  if (!ext) return json({ error: 'รองรับเฉพาะไฟล์รูป JPG / PNG / WEBP' }, 400)

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  const { data: order } = await db.from('orders')
    .select('id, total, created_at, status, payment_method, payment_status, slip_attempts')
    .eq('id', orderId).maybeSingle()
  if (!order || order.payment_method !== 'promptpay') return json({ error: 'ไม่พบออเดอร์' }, 404)
  if (order.status === 'cancelled') return json({ error: 'ออเดอร์นี้ถูกยกเลิกแล้ว' }, 409)
  if (order.payment_status === 'paid') return json({ payment_status: 'paid', note: 'ชำระเงินแล้ว' })
  if (order.slip_attempts >= MAX_ATTEMPTS) return json({ error: 'ส่งสลิปเกินจำนวนครั้งที่กำหนด กรุณาติดต่อร้าน' }, 429)

  const { count: demoAdmins } = await db.from('admins').select('user_id', { count: 'exact', head: true }).eq('is_demo', true)
  const isDemo = (demoAdmins ?? 0) > 0
  const apiKey = Deno.env.get('EASYSLIP_API_KEY')

  // เก็บรูปสลิปไว้ให้ผู้จัดการเปิดดู (ร้านเดโมไม่เก็บ)
  let slipPath: string | null = null
  if (!isDemo) {
    slipPath = `${orderId}/${Date.now()}.${ext}`
    const { error } = await db.storage.from('slips').upload(slipPath, file, { contentType: file.type })
    if (error) slipPath = null
  }
  await db.from('orders').update({
    slip_attempts: order.slip_attempts + 1, payment_status: 'pending', verify_note: 'กำลังตรวจสลิป',
    ...(slipPath ? { slip_path: slipPath } : {}),
  }).eq('id', orderId)

  let result: Result
  if (isDemo) {
    result = { payment_status: 'paid', note: 'เดโม: จำลองการตรวจสลิปผ่าน', slip_ref: `DEMO-${orderId.replaceAll('-', '')}` }
  } else if (!apiKey) {
    result = { payment_status: 'pending', note: 'ได้รับสลิปแล้ว รอพนักงานตรวจสอบ' }
  } else {
    result = await verifyWithEasySlip(db, apiKey, file, order)
  }

  const update: Record<string, unknown> = { payment_status: result.payment_status, verify_note: result.note }
  if (result.slip_ref) update.slip_ref = result.slip_ref
  if (result.payment_status === 'paid') update.paid_at = new Date().toISOString()
  const { error } = await db.from('orders').update(update).eq('id', orderId)
  if (error) {
    // slip_ref ซ้ำกับออเดอร์อื่น (unique index) = สลิปถูกใช้ไปแล้ว
    const dup = error.code === '23505'
    result = dup ? { payment_status: 'rejected', note: 'สลิปนี้ถูกใช้กับออเดอร์อื่นแล้ว' } : { payment_status: 'pending', note: 'ได้รับสลิปแล้ว รอพนักงานตรวจสอบ' }
    await db.from('orders').update({ payment_status: result.payment_status, verify_note: result.note }).eq('id', orderId)
  }
  return json({ payment_status: result.payment_status, note: result.note })
})

// เรียก EasySlip API v2: https://document.easyslip.com/en/v2/verify/bank/image
// deno-lint-ignore no-explicit-any
async function verifyWithEasySlip(db: any, apiKey: string, file: File, order: { id: string; total: number | string; created_at: string }): Promise<Result> {
  const total = Number(order.total)
  const body = new FormData()
  body.append('image', file, file.name || 'slip.jpg')
  body.append('matchAccount', 'true')
  body.append('matchAmount', String(total))
  body.append('checkDuplicate', 'true')

  // deno-lint-ignore no-explicit-any
  let res: any
  try {
    const r = await fetch(Deno.env.get('EASYSLIP_URL') ?? 'https://api.easyslip.com/v2/verify/bank', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}` }, body,
    })
    res = await r.json()
  } catch {
    return { payment_status: 'pending', note: 'ระบบตรวจสลิปขัดข้อง รอพนักงานตรวจสอบ' }
  }

  if (!res?.success) {
    const code = res?.error?.code ?? ''
    if (code === 'SLIP_NOT_FOUND') return { payment_status: 'rejected', note: 'ไม่พบ QR บนสลิป กรุณาส่งรูปสลิปที่ชัดเจน' }
    if (code === 'SLIP_PENDING') return { payment_status: 'pending', note: 'ธนาคารยังไม่ยืนยันรายการ ลองส่งใหม่ในอีก 2-3 นาที' }
    if (code === 'INVALID_IMAGE_FORMAT' || code === 'IMAGE_SIZE_TOO_LARGE') return { payment_status: 'rejected', note: 'ไฟล์รูปไม่ถูกต้อง' }
    return { payment_status: 'pending', note: `ตรวจอัตโนมัติไม่ได้ (${code || 'error'}) รอพนักงานตรวจสอบ` }
  }

  const d = res.data ?? {}
  const ref: string | undefined = d.rawSlip?.transRef
  const amount = Number(d.amountInSlip ?? d.rawSlip?.amount?.amount)
  const slipDate = d.rawSlip?.date ? new Date(d.rawSlip.date) : null

  if (!ref) return { payment_status: 'pending', note: 'อ่านเลขอ้างอิงสลิปไม่ได้ รอพนักงานตรวจสอบ' }
  if (d.isDuplicate) {
    // EasySlip เคยเห็นสลิปนี้แล้ว: ถ้าเป็นออเดอร์อื่นในร้านเรา = ใช้ซ้ำ
    const { data: other } = await db.from('orders').select('id').eq('slip_ref', ref).neq('id', order.id).maybeSingle()
    if (other) return { payment_status: 'rejected', note: 'สลิปนี้ถูกใช้กับออเดอร์อื่นแล้ว' }
  }
  if (!(Math.abs(amount - total) < 0.005)) {
    return { payment_status: 'rejected', note: `ยอดในสลิป ฿${amount || 0} ไม่ตรงกับยอดออเดอร์ ฿${total}` }
  }
  // สลิปต้องโอนหลังสร้างออเดอร์ (เผื่อเวลาคลาดเคลื่อน 10 นาที) กันเอาสลิปเก่ามาใช้
  if (slipDate && slipDate.getTime() < new Date(order.created_at).getTime() - 10 * 60 * 1000) {
    return { payment_status: 'rejected', note: 'สลิปนี้โอนก่อนสั่งออเดอร์ กรุณาโอนใหม่ตามยอดนี้' }
  }
  if (!d.matchedAccount) {
    return { payment_status: 'pending', note: 'บัญชีผู้รับไม่ตรงกับบัญชีร้าน รอพนักงานตรวจสอบ', slip_ref: ref }
  }
  return { payment_status: 'paid', note: 'ตรวจสลิปอัตโนมัติผ่าน: ยอดตรง บัญชีผู้รับตรง', slip_ref: ref }
}
