import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus } from 'lucide-react'
import { useStore, unitPrice } from '../store'
import { products, promo, toppings } from '../data'
import TopBar from '../components/TopBar'
import Drink from '../components/Drink'

export default function Cart() {
  const { state, changeQty, cartTotal, checkout, notify, topUp } = useStore()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState(false)
  const discount = applied ? Math.round((cartTotal * promo.percent) / 100) : 0
  const total = cartTotal - discount

  const pay = () => {
    if (state.balance < total) {
      notify('ยอดเงินไม่พอ เติมให้ 500 บาทเพื่อทดลอง')
      topUp(500)
      return
    }
    topUp(-total)
    checkout()
    notify('สั่งซื้อสำเร็จ! ได้รับแสตมป์และแต้มแล้ว')
    nav('/')
  }

  return (
    <div>
      <div className="px-6 pt-6">
        <button onClick={() => nav(-1)} aria-label="กลับ" className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-soft"><ArrowLeft size={20} /></button>
      </div>
      <TopBar title="ตะกร้า" subtitle={state.mode === 'pickup' ? `รับเองที่ ${state.store}` : 'จัดส่งถึงที่อยู่ของฉัน'} />
      {state.cart.length === 0 ? (
        <p className="p-10 text-center text-espresso-soft">ยังไม่มีสินค้าในตะกร้า</p>
      ) : (
        <div className="px-6">
          <ul className="space-y-3">
            {state.cart.map((l) => {
              const p = products.find((x) => x.id === l.productId)!
              const details = [l.sweetness, l.ice, ...l.toppings.map((t) => toppings[t]?.name)].filter(Boolean).join(' · ')
              return (
                <li key={l.key} className="flex items-start gap-3 rounded-3xl bg-white p-3 shadow-soft">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cream-deep">
                    <Drink colors={p.colors} hot={p.hot} bakery={p.category === 'bakery'} className="h-12 w-12" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{p.name}</p>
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
          <div className="mt-4 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="โค้ดส่วนลด" className="h-12 flex-1 rounded-2xl bg-white px-4 shadow-sm outline-none" />
            <button
              onClick={() => {
                const ok = code.trim().toUpperCase() === promo.code
                setApplied(ok)
                notify(ok ? `ใช้โค้ดแล้ว ลด ${promo.percent}%` : 'โค้ดไม่ถูกต้อง')
              }}
              className="rounded-2xl bg-sage px-5 text-white"
            >
              ใช้
            </button>
          </div>
          <dl className="mt-5 space-y-2 rounded-3xl bg-white p-5 text-sm shadow-soft">
            <div className="flex justify-between"><dt>ยอดรวม</dt><dd>฿{cartTotal.toFixed(2)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-sage"><dt>ส่วนลด</dt><dd>-฿{discount.toFixed(2)}</dd></div>}
            <div className="flex justify-between border-t border-dashed border-sand pt-2 text-lg font-semibold"><dt>ยอดชำระ</dt><dd>฿{total.toFixed(2)}</dd></div>
            <div className="flex justify-between text-espresso-soft"><dt>ยอดในวอลเล็ต</dt><dd>฿{state.balance.toFixed(2)}</dd></div>
          </dl>
          <button onClick={pay} className="mt-5 w-full rounded-2xl bg-clay py-4 font-semibold text-white shadow-soft">
            ชำระเงิน ฿{total.toFixed(0)}
          </button>
        </div>
      )}
    </div>
  )
}
