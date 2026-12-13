import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { normOrder, statusLabel, type Order, type OrderStatus } from '../lib/db'
import { paymentLabel } from '../data'
import { useStore } from '../store'
import TopBar from '../components/TopBar'
import OrderItems from '../components/OrderItems'
import PromptPayPanel from '../components/PromptPayPanel'

const steps: OrderStatus[] = ['received', 'preparing', 'ready', 'completed']

export default function OrderStatusPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { state } = useStore()
  const [order, setOrder] = useState<Order | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!supabase) {
      const o = state.demoOrders.find((x) => x.id === id)
      setOrder(o ?? null)
      setMissing(!o)
      return
    }
    let alive = true
    const load = async () => {
      const { data } = await supabase!.rpc('get_order', { p_id: id })
      if (!alive) return
      const row = (data as Order[] | null)?.[0]
      if (row) setOrder(normOrder(row))
      else setMissing(true)
    }
    load()
    const t = setInterval(load, 5000) // เช็กสถานะทุก 5 วินาที
    return () => { alive = false; clearInterval(t) }
  }, [id, state.demoOrders])

  const idx = order ? steps.indexOf(order.status) : -1

  return (
    <div>
      <div className="px-6 pt-6">
        <button onClick={() => nav('/orders')} aria-label="กลับ" className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-soft"><ArrowLeft size={20} /></button>
      </div>
      <TopBar title={order ? `ออเดอร์ #${order.order_no}` : 'ออเดอร์'} subtitle={order ? new Date(order.created_at).toLocaleString('th-TH') : undefined} />
      {missing && <p className="p-10 text-center text-espresso-soft">ไม่พบออเดอร์นี้</p>}
      {!order && !missing && <p className="p-10 text-center text-espresso-soft">กำลังโหลด...</p>}
      {order && (
        <div className="space-y-4 px-6">
          <section className="rounded-blob bg-espresso p-5 text-cream shadow-soft">
            <p className="text-sm text-cream/70">สถานะ</p>
            <p className="text-2xl font-semibold">{statusLabel[order.status]}</p>
            {order.status !== 'cancelled' && (
              <ol className="mt-4 flex items-center">
                {steps.map((s, i) => (
                  <li key={s} className="flex flex-1 items-center last:flex-none">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${i <= idx ? 'bg-clay' : 'border border-cream/30'}`}>
                      {i <= idx ? <Check size={16} /> : <span className="text-xs">{i + 1}</span>}
                    </span>
                    {i < steps.length - 1 && <span className={`mx-1 h-0.5 flex-1 ${i < idx ? 'bg-clay' : 'bg-cream/20'}`} />}
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-3 text-sm text-cream/80">
              {order.mode === 'pickup' ? `รับเองที่ ${order.store ?? ''}` : 'จัดส่งถึงที่อยู่'}
              {order.status === 'ready' && (order.mode === 'pickup' ? ' · มารับได้เลย!' : ' · กำลังออกไปส่ง')}
            </p>
          </section>
          {order.payment_method === 'promptpay' && order.status !== 'cancelled' && (
            <PromptPayPanel order={order} onChange={(p) => setOrder((o) => (o ? { ...o, ...p } : o))} />
          )}
          <section className="rounded-3xl bg-white p-5 shadow-soft">
            <OrderItems items={order.items} />
            <dl className="mt-4 space-y-1 border-t border-dashed border-sand pt-3 text-sm">
              {order.discount > 0 && <div className="flex justify-between text-sage"><dt>ส่วนลด</dt><dd>-฿{order.discount}</dd></div>}
              {!!order.delivery_fee && <div className="flex justify-between"><dt>ค่าส่ง</dt><dd>฿{order.delivery_fee}</dd></div>}
              {order.payment_method && <div className="flex justify-between text-espresso-soft"><dt>ชำระด้วย</dt><dd>{paymentLabel[order.payment_method]}{order.payment_status === 'paid' && ' · ชำระแล้ว'}</dd></div>}
              <div className="flex justify-between text-lg font-semibold"><dt>ยอดชำระ</dt><dd>฿{order.total}</dd></div>
            </dl>
          </section>
          {!supabase && <p className="text-center text-xs text-espresso-soft">โหมดทดลอง: ยังไม่ได้เชื่อมฐานข้อมูล ออเดอร์นี้เก็บในเครื่องเท่านั้น</p>}
        </div>
      )}
    </div>
  )
}
