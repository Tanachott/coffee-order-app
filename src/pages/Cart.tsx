import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, Plus } from 'lucide-react'
import { useStore } from '../store'
import { useMenu } from '../menu'
import { supabase } from '../lib/supabase'
import { deliveryFeeFor, paymentHint, paymentLabel, type PaymentMethod } from '../data'
import TopBar from '../components/TopBar'
import Drink from '../components/Drink'
import { CountUp } from '../lib/useCountUp'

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

  const field = 'h-12 w-full border-b border-espresso/15 bg-transparent outline-none placeholder:text-espresso-soft/60 focus:border-espresso'

  return (
    <div className="pb-6">
      <TopBar back title="ตะกร้า" subtitle={`${state.mode === 'pickup' ? 'รับที่ร้าน' : 'จัดส่งจาก'} · ${branch?.name ?? ''}`} />
      {lines.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="serif text-2xl">ตะกร้ายังว่าง</p>
          <p className="mt-2 text-sm text-espresso-soft">เลือกแก้วโปรดจากเมนูได้เลย</p>
          <button onClick={() => nav('/menu')} className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm text-cream">ไปที่เมนู</button>
          {state.myOrders.length > 0 && <button onClick={() => nav('/orders')} className="mt-4 block w-full text-sm text-espresso-soft underline underline-offset-4">ดูออเดอร์ของฉัน</button>}
        </div>
      ) : (
        <div className="px-6">
          <ul className="border-t border-espresso">
            {lines.map((l) => {
              const p = productById.get(l.productId)!
              const details = [l.sweetness, l.ice, ...l.toppings.map((t) => topById.get(t)?.name)].filter(Boolean).join(' · ')
              return (
                <li key={l.key} className="flex items-start gap-3 border-b border-espresso/10 py-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-cream-deep">
                    <Drink product={p} className="h-12 w-12" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-tight">{p.name} {p.soldOut && <span className="text-xs text-clay-dark">(หมดแล้ว)</span>}</p>
                    {details && <p className="mt-0.5 text-xs text-espresso-soft">{details}</p>}
                    {l.note && <p className="mt-0.5 text-xs italic text-espresso-soft">“{l.note}”</p>}
                    <p className="mt-1.5 text-sm num">฿{unitPrice(l.productId, l.toppings) * l.qty}</p>
                  </div>
                  <div className="flex shrink-0 items-center self-center rounded-full border border-espresso/15">
                    <button aria-label="ลด" onClick={() => changeQty(l.key, -1)} className="grid h-8 w-8 place-items-center"><Minus size={14} /></button>
                    <span className="w-4 text-center text-sm num">{l.qty}</span>
                    <button aria-label="เพิ่ม" onClick={() => changeQty(l.key, 1)} className="grid h-8 w-8 place-items-center"><Plus size={14} /></button>
                  </div>
                </li>
              )
            })}
          </ul>

          <Section title="ผู้รับ">
            <input value={state.userName === 'คุณลูกค้า' ? '' : state.userName} onChange={(e) => setContact({ userName: e.target.value })} placeholder="ชื่อผู้รับ *" className={field} />
            <input value={state.phone} onChange={(e) => setContact({ phone: e.target.value })} placeholder="เบอร์โทร" inputMode="tel" className={field} />
            {state.mode === 'delivery' && (
              <textarea value={state.address} onChange={(e) => setContact({ address: e.target.value })} rows={2} placeholder="ที่อยู่จัดส่ง *" className={`${field} h-auto resize-none py-3`} />
            )}
          </Section>

          <Section title="ชำระเงิน">
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(paymentLabel) as PaymentMethod[]).map((m) => (
                <button key={m} onClick={() => setPayment(m)}
                  className={`rounded-full border py-2.5 text-[13px] transition ${state.payment === m ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-white'}`}>
                  {paymentLabel[m]}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-espresso-soft">{paymentHint[state.payment]}</p>
          </Section>
          {branch && !branch.isOpen && <p className="mt-5 rounded-xl bg-clay-soft p-3 text-sm text-clay-dark">{branch.name} ปิดรับออเดอร์อยู่ เลือกสาขาอื่นในหน้าเมนู</p>}

          <Section title="โค้ดส่วนลด">
            <div className="flex items-center gap-3 border-b border-espresso/15">
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="เช่น MELLOW20" className="h-12 flex-1 bg-transparent uppercase tracking-wide outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-espresso-soft/60" />
              <button onClick={applyCode} className="text-sm font-medium underline underline-offset-4">ใช้โค้ด</button>
            </div>
          </Section>

          {/* ใบเสร็จ */}
          <dl className="mt-8 space-y-2 rounded-2xl bg-white p-5 text-sm shadow-soft">
            <div className="flex justify-between"><dt className="text-espresso-soft">ค่าเครื่องดื่ม</dt><dd className="num">฿{cartTotal.toFixed(2)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-sage"><dt>ส่วนลด {applied?.code}</dt><dd className="num">−฿{discount.toFixed(2)}</dd></div>}
            {state.mode === 'delivery' && <div className="flex justify-between"><dt className="text-espresso-soft">ค่าส่ง {fee === 0 && branch?.freeDeliveryMin ? '(ส่งฟรี)' : ''}</dt><dd className="num">฿{fee.toFixed(2)}</dd></div>}
            <div className="flex items-baseline justify-between border-t border-dashed border-espresso/20 pt-3">
              <dt className="font-medium">ยอดชำระ</dt><dd className="serif text-[28px] leading-none num"><CountUp value={total} decimals={2} prefix="฿" /></dd>
            </div>
          </dl>
          <button disabled={sending} onClick={submit} className="press mt-5 flex h-14 w-full items-center justify-between rounded-full bg-espresso px-6 font-medium text-cream disabled:opacity-60">
            <span>{sending ? 'กำลังส่งออเดอร์...' : 'ยืนยันสั่งซื้อ'}</span>
            <span className="flex items-center gap-2 num"><CountUp value={total} prefix="฿" /> <ArrowRight size={18} /></span>
          </button>
        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="eyebrow mb-2 text-espresso">{title}</h2>
      {children}
    </section>
  )
}
