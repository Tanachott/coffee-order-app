import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { BadgeCheck, Clock, Download, ImageUp, ShieldAlert } from 'lucide-react'
import { useMenu } from '../menu'
import { useStore } from '../store'
import { supabase } from '../lib/supabase'
import { normalizePromptPayId, promptPayPayload } from '../lib/promptpay'
import { submitSlip } from '../lib/slip'
import { DEMO } from '../config'
import type { Order } from '../lib/db'

/** ส่วนจ่ายเงินด้วย QR พร้อมเพย์ในหน้าสถานะออเดอร์: QR ยอดตรง + แนบสลิป + ผลตรวจ */
export default function PromptPayPanel({ order, onChange }: { order: Order; onChange: (o: Partial<Order>) => void }) {
  const { settings } = useMenu()
  const { markLocalPaid } = useStore()
  const [qr, setQr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const status = order.payment_status ?? 'unpaid'
  const valid = !!normalizePromptPayId(settings.promptpayId)

  useEffect(() => {
    if (!valid || status === 'paid') return
    QRCode.toDataURL(promptPayPayload(settings.promptpayId, order.total), { margin: 1, width: 480, color: { dark: '#1f1b16', light: '#ffffff' } })
      .then(setQr).catch(() => setQr(null))
  }, [valid, settings.promptpayId, order.total, status])

  const upload = async (file: File) => {
    setBusy(true); setErr(null)
    try {
      if (!supabase) {
        markLocalPaid(order.id)
        onChange({ payment_status: 'paid', verify_note: 'เดโม: จำลองการตรวจสลิปผ่าน' })
      } else {
        onChange({ payment_status: 'pending', verify_note: 'กำลังตรวจสลิป' })
        const r = await submitSlip(order.id, file, DEMO.enabled)
        onChange({ payment_status: r.payment_status, verify_note: r.note })
      }
    } catch (e) {
      setErr((e as Error).message)
      onChange({ payment_status: status, verify_note: order.verify_note })
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  if (status === 'paid') {
    return (
      <section className="flex items-center gap-3 rounded-3xl bg-sage-soft p-5">
        <BadgeCheck className="shrink-0 text-sage" size={26} strokeWidth={1.7} />
        <div>
          <p className="font-semibold">ชำระเงินแล้ว ฿{order.total}</p>
          {order.verify_note && <p className="text-xs text-espresso-soft">{order.verify_note}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft">
      <p className="eyebrow text-espresso">สแกนจ่ายด้วยพร้อมเพย์</p>
      {!valid ? (
        <p className="mt-2 text-sm text-clay-dark">ร้านยังไม่ได้ตั้งเลขพร้อมเพย์ กรุณาชำระกับพนักงาน</p>
      ) : (
        <>
          <div className="mx-auto mt-4 w-56 rounded-2xl bg-[#fff] p-3 ring-1 ring-espresso/10">
            {qr ? <img src={qr} alt={`QR พร้อมเพย์ ยอด ${order.total} บาท`} className="w-full" /> : <div className="aspect-square animate-pulse rounded-xl bg-cream" />}
          </div>
          <p className="serif mt-4 text-center text-[32px] leading-none num">฿{order.total.toFixed(2)}</p>
          <p className="text-center text-sm text-espresso-soft">{settings.promptpayName || settings.shopName}</p>
          {qr && (
            <a href={qr} download={`promptpay-${order.order_no}.png`} className="mx-auto mt-3 flex w-fit items-center gap-1 text-sm underline underline-offset-4">
              <Download size={14} /> บันทึกรูป QR
            </a>
          )}
          <ol className="mt-4 list-decimal space-y-0.5 pl-5 text-xs text-espresso-soft">
            <li>สแกนหรือบันทึก QR แล้วเปิดในแอปธนาคาร (ยอดเงินขึ้นให้อัตโนมัติ)</li>
            <li>โอนแล้วกด "แนบสลิป" ระบบจะเช็กยอด บัญชีผู้รับ และสลิปซ้ำให้ทันที</li>
          </ol>
          {DEMO.enabled && (
            <p className="mt-2 rounded-xl bg-clay-soft px-3 py-2 text-xs text-clay-dark">ร้านเดโม: ห้ามโอนจริง แนบรูปอะไรก็ได้ ระบบจะจำลองว่าตรวจผ่าน</p>
          )}
        </>
      )}

      {status === 'pending' && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-cream px-3 py-2 text-sm">
          <Clock size={16} className="mt-0.5 shrink-0" /> {order.verify_note || 'ได้รับสลิปแล้ว รอตรวจสอบ'}
        </p>
      )}
      {status === 'rejected' && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay-dark">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" /> {order.verify_note || 'สลิปไม่ผ่าน'} กรุณาแนบสลิปที่ถูกต้องอีกครั้ง
        </p>
      )}
      {err && <p className="mt-3 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay-dark">{err}</p>}

      {valid && (
        <>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button disabled={busy} onClick={() => fileRef.current?.click()} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-espresso font-medium text-cream disabled:opacity-60">
            <ImageUp size={18} /> {busy ? 'กำลังตรวจสลิป...' : status === 'unpaid' ? 'แนบสลิป' : 'แนบสลิปใหม่'}
          </button>
        </>
      )}
    </section>
  )
}
