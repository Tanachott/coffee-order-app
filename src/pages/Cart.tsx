import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus } from 'lucide-react'
import { useStore } from '../store'
import { useMenu } from '../menu'
import { supabase } from '../lib/supabase'
import { deliveryFeeFor, paymentLabel, type PaymentMethod } from '../data'
import TopBar from '../components/TopBar'
import Drink from '../components/Drink'

export default function Cart() {
  const { state, changeQty, cartTotal, placeOrder, notify, setContact, branch, setPayment } = useStore()
  const { productById, topById, unitPrice, banners } = useMenu()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(null)
  const [sending, setSending] = useState(false)
  const discount = applied ? Math.round((cartTotal * applied.percent) / 100) : 0
  const fee = deliveryFeeFor(branch, state.mode, cartTotal - discount)
  const total = cartTotal - discount + fee
  const lines = state.cart.filter((l) => productById.has(l.productId))

  const applyCode = async () => {
    const c = code.trim().toUpperCase()
    if (!c) return
    let percent: number | null = null
    if (supabase) {
      const { data } = await supabase.rpc('check_promo', { p_code: c, p_subtotal: cartTotal })
      percent = (data as number | null) ?? null
    } else {
      percent = banners.find((b) => b.code === c)?.percent ?? null
    }
    setApplied(percent ? { code: c, percent } : null)
    notify(percent ? `ใช้โค้ดแล้ว ลด ${percent}%` : 'โค้ดไม่ถูกต้องหรือหมดอายุ')
  }

  const submit = async () => {
    if (!state.userName.trim() || state.userName === 'คุณลูกค้า') return notify('กรุณาใส่ชื่อผู้รับ')
    if (state.mode === 'delivery' && !state.address.trim()) return notify('กรุณาใส่ที่อยู่จัดส่ง')
    setSending(true)
    try {
      const id = await placeOrder(applied?.code ?? null)
      notify('ส่งออเดอร์แล้ว!')
      nav(`/order/${id}`, { replace: true })
    } catch (e) {
      notify(e instanceof Error ? e.message : 'ส่งออเดอร์ไม่สำเร็จ')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <div className="px-6 pt-6">
        <button onClick={() => nav(-1)} aria-label="กลับ" className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-soft"><ArrowLeft size={20} /></button>
      </div>
      <TopBar title="ตะกร้า" subtitle={`${state.mode === 'pickup' ? 'รับเองที่' : 'จัดส่งจาก'} ${branch?.name ?? ''}`} />
      {lines.length === 0 ? (
        <div className="p-10 text-center text-espresso-soft">
          <p>ยังไม่มีสินค้าในตะกร้า</p>
          {state.myOrders.length > 0 && <button onClick={() => nav('/orders')} className="mt-4 text-clay underline">ดูออเดอร์ของฉัน</button>}
        </div>
      ) : (
        <div className="px-6">
          <ul className="space-y-3">
            {lines.map((l) => {
              const p = productById.get(l.productId)!
              const details = [l.sweetness, l.ice, ...l.toppings.map((t) => topById.get(t)?.name)].filter(Boolean).join(' · ')
              return (
                <li key={l.key} className="flex items-start gap-3 rounded-3xl bg-white p-3 shadow-soft">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cream-deep">
                    <Drink product={p} className="h-12 w-12" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{p.name} {p.soldOut && <span className="text-xs text-clay-dark">(หมดแล้ว)</span>}</p>
                    {details && <p className="text-xs text-espresso-soft">{details}</p>}
                    {l.note && <p className="text-xs italic text-espresso-soft">“{l.note}”</p>}
                    <p className="mt-1 text-sm text-clay">฿{unitPrice(l.productId, l.toppings) * l.qty}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 self-center rounded-2xl bg-cream-deep p-1">
                    <button aria-label="ลด" onClick={() => changeQty(l.key, -1)} className="grid h-8 w-8 place-items-center rounded-xl bg-white"><Minus size={16} /></button>
                    <span className="w-5 text-center">{l.qty}</span>
                    <button aria-label="เพิ่ม" onClick={() => changeQty(l.key, 1)} className="grid h-8 w-8 place-items-center rounded-xl bg-espresso text-cream"><Plus size={16} /></button>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* ข้อมูลผู้สั่ง */}
          <section className="mt-5 space-y-2 rounded-3xl bg-white p-4 shadow-soft">
            <h2 className="font-semibold">ข้อมูลผู้สั่ง</h2>
            <input value={state.userName === 'คุณลูกค้า' ? '' : state.userName} onChange={(e) => setContact({ userName: e.target.value })} placeholder="ชื่อผู้รับ *" className="h-11 w-full rounded-xl bg-cream px-4 outline-none" />
            <input value={state.phone} onChange={(e) => setContact({ phone: e.target.value })} placeholder="เบอร์โทร" inputMode="tel" className="h-11 w-full rounded-xl bg-cream px-4 outline-none" />
            {state.mode === 'delivery' && (
              <textarea value={state.address} onChange={(e) => setContact({ address: e.target.value })} rows={2} placeholder="ที่อยู่จัดส่ง *" className="w-full resize-none rounded-xl bg-cream px-4 py-2.5 outline-none" />
            )}
          </section>

          <section className="mt-4 rounded-3xl bg-white p-4 shadow-soft">
            <h2 className="font-semibold">วิธีชำระเงิน</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(Object.keys(paymentLabel) as PaymentMethod[]).map((m) => (
                <button key={m} onClick={() => setPayment(m)} className={`rounded-xl py-2.5 text-sm ${state.payment === m ? 'bg-espresso text-cream' : 'bg-cream'}`}>{paymentLabel[m]}</button>
              ))}
            </div>
            <p className="mt-2 text-xs text-espresso-soft">{state.payment === 'cash' ? 'จ่ายที่ร้าน หรือกับพนักงานส่ง' : 'โอนตอนรับสินค้า แสดงสลิปให้พนักงาน'}</p>
          </section>
          {branch && !branch.isOpen && <p className="mt-4 rounded-2xl bg-clay-soft p-3 text-sm text-clay-dark">{branch.name} ปิดรับออเดอร์อยู่ เลือกสาขาอื่นในหน้าเมนู</p>}

          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="โค้ดส่วนลด" className="h-12 flex-1 rounded-2xl bg-white px-4 uppercase shadow-sm outline-none" />
            <button onClick={applyCode} className="rounded-2xl bg-sage px-5 text-white">ใช้</button>
          </div>
          <dl className="mt-5 space-y-2 rounded-3xl bg-white p-5 text-sm shadow-soft">
            <div className="flex justify-between"><dt>ยอดรวม</dt><dd>฿{cartTotal.toFixed(2)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-sage"><dt>ส่วนลด ({applied?.code})</dt><dd>-฿{discount.toFixed(2)}</dd></div>}
            {state.mode === 'delivery' && <div className="flex justify-between"><dt>ค่าส่ง {fee === 0 && branch?.freeDeliveryMin ? '(ส่งฟรี)' : ''}</dt><dd>฿{fee.toFixed(2)}</dd></div>}
            <div className="flex justify-between border-t border-dashed border-sand pt-2 text-lg font-semibold"><dt>ยอดชำระ</dt><dd>฿{total.toFixed(2)}</dd></div>

          </dl>
          <button disabled={sending} onClick={submit} className="mt-5 w-full rounded-2xl bg-clay py-4 font-semibold text-white shadow-soft disabled:opacity-60">
            {sending ? 'กำลังส่ง...' : `ยืนยันสั่งซื้อ ฿${total.toFixed(0)}`}
          </button>
        </div>
      )}
    </div>
  )
}
