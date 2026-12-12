import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { products, promo } from '../data'
import PageHeader from '../components/PageHeader'
import Cup from '../components/Cup'
import { ChevronLeft, MinusIcon, PlusIcon } from '../components/Icons'

export default function Cart() {
  const { state, changeQty, cartTotal, checkout, notify, topUp } = useStore()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [applied, setApplied] = useState(false)
  const discount = applied ? Math.round((cartTotal * promo.percent) / 100) : 0
  const total = cartTotal - discount

  const pay = () => {
    if (state.balance < total) {
      notify('ยอดเงินไม่พอ เติมเงินให้ 500 บาทเพื่อทดลอง')
      topUp(500)
      return
    }
    topUp(-total)
    checkout()
    notify('สั่งซื้อสำเร็จ! ได้รับแสตมป์และคะแนนแล้ว')
    nav('/')
  }

  return (
    <div className="min-h-full bg-white pb-8">
      <PageHeader title="ตะกร้าของฉัน" left={<button onClick={() => nav(-1)} aria-label="กลับ"><ChevronLeft /></button>} />
      <p className="px-5 pt-4 text-sm text-slate-500">
        {state.mode === 'pickup' ? `รับที่ร้าน · ${state.store}` : 'จัดส่งถึงที่อยู่ของฉัน'}
      </p>
      {state.cart.length === 0 ? (
        <p className="p-10 text-center text-slate-400">ยังไม่มีสินค้าในตะกร้า</p>
      ) : (
        <>
          <ul className="divide-y px-5">
            {state.cart.map((l) => {
              const p = products.find((x) => x.id === l.productId)!
              return (
                <li key={l.productId} className="flex items-center gap-3 py-4">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100">
                    <Cup color={p.color} topping={p.topping} label={false} className="h-14 w-12" />
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-slate-500">฿ {p.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => changeQty(p.id, -1)} className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-navy"><MinusIcon /></button>
                    <span className="w-4 text-center">{l.qty}</span>
                    <button onClick={() => changeQty(p.id, 1)} className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white"><PlusIcon /></button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="mx-5 mt-2 flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="โค้ดส่วนลด" className="h-11 flex-1 rounded-xl bg-page px-4 outline-none" />
            <button
              onClick={() => {
                const ok = code.trim().toUpperCase() === promo.code
                setApplied(ok)
                notify(ok ? `ใช้โค้ดแล้ว ลด ${promo.percent}%` : 'โค้ดไม่ถูกต้อง')
              }}
              className="rounded-xl bg-navy px-4 text-white"
            >
              ใช้โค้ด
            </button>
          </div>
          <dl className="mx-5 mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt>ยอดรวม</dt><dd>฿ {cartTotal.toFixed(2)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-latte"><dt>ส่วนลด</dt><dd>-฿ {discount.toFixed(2)}</dd></div>}
            <div className="flex justify-between text-lg font-bold"><dt>ยอดชำระ</dt><dd>฿ {total.toFixed(2)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>ยอดเงินในวอลเล็ต</dt><dd>฿ {state.balance.toFixed(2)}</dd></div>
          </dl>
          <button onClick={pay} className="mx-5 mt-6 w-[calc(100%-2.5rem)] rounded-full bg-navy py-3.5 font-bold text-white">
            ชำระเงินด้วยวอลเล็ต
          </button>
        </>
      )}
    </div>
  )
}
