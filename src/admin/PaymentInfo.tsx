import { useState } from 'react'
import { BadgeCheck, Clock, FileImage, ShieldAlert, CircleDashed } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { paymentLabel, paymentStatusLabel, type PaymentStatus } from '../data'
import type { Order } from '../lib/db'
import { Btn } from './ui'

const tone: Record<PaymentStatus, string> = {
  paid: 'bg-sage-soft text-espresso',
  pending: 'bg-amber-100 text-amber-900',
  rejected: 'bg-red-50 text-red-700',
  unpaid: 'bg-cream text-espresso-soft',
}
const icon: Record<PaymentStatus, typeof Clock> = { paid: BadgeCheck, pending: Clock, rejected: ShieldAlert, unpaid: CircleDashed }

/** สถานะการชำระเงินของออเดอร์ + ปุ่มดูสลิป / ยืนยัน / ปฏิเสธ (สำหรับพนักงาน) */
export default function PaymentInfo({ order: o, compact, onChanged }: { order: Order; compact?: boolean; onChanged?: (p: Partial<Order>) => void }) {
  const [busy, setBusy] = useState(false)
  const s: PaymentStatus = o.payment_status ?? 'unpaid'
  const Icon = icon[s]
  const isQr = o.payment_method === 'promptpay'

  const set = async (status: PaymentStatus) => {
    if (!supabase) return
    if (status === 'rejected' && !window.confirm('ยืนยันว่าไม่พบยอดโอน? ลูกค้าจะต้องแนบสลิปใหม่')) return
    setBusy(true)
    const { error } = await supabase.rpc('set_payment_status', { p_id: o.id, p_status: status, p_note: null })
    setBusy(false)
    if (error) window.alert(`บันทึกไม่สำเร็จ: ${error.message}`)
    else onChanged?.({ payment_status: status })
  }

  const openSlip = async () => {
    if (!supabase || !o.slip_path) return
    const { data, error } = await supabase.storage.from('slips').createSignedUrl(o.slip_path, 300)
    if (error || !data) window.alert('เปิดสลิปไม่ได้')
    else window.open(data.signedUrl, '_blank', 'noopener')
  }

  return (
    <div className="mt-2 text-xs">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-espresso-soft">{o.payment_method && paymentLabel[o.payment_method]}</span>
        {(isQr || s === 'paid') && (
          <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-medium ${tone[s]}`}><Icon size={12} /> {paymentStatusLabel[s]}</span>
        )}
        {o.slip_path && <button onClick={openSlip} className="inline-flex items-center gap-1 text-clay underline"><FileImage size={12} /> ดูสลิป</button>}
      </div>
      {isQr && o.verify_note && s !== 'unpaid' && !compact && <p className="mt-1 text-espresso-soft">{o.verify_note}</p>}
      {isQr && s !== 'paid' && o.status !== 'cancelled' && (s === 'pending' || s === 'rejected' || !compact) && (
        <div className="mt-2 flex gap-2">
          <Btn tone="ghost" disabled={busy} className="min-w-0 flex-1 !px-2 !py-1.5 !text-xs" onClick={() => set('paid')}>ยืนยันรับเงิน</Btn>
          {s !== 'rejected' && <Btn tone="danger" disabled={busy} className="min-w-0 flex-1 !px-2 !py-1.5 !text-xs" onClick={() => set('rejected')}>ไม่พบยอดโอน</Btn>}
        </div>
      )}
    </div>
  )
}
