import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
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

  const stepLabel: Record<string, string> = { received: 'รับออเดอร์', preparing: 'กำลังทำ', ready: order?.mode === 'delivery' ? 'กำลังส่ง' : 'พร้อมรับ', completed: 'เสร็จ' }

  return (
    <div className="pb-6">
      <TopBar back="/orders" title={order ? `ออเดอร์ #${order.order_no}` : 'ออเดอร์'} subtitle={order ? new Date(order.created_at).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : undefined} />
      {missing && <p className="p-10 text-center text-espresso-soft">ไม่พบออเดอร์นี้</p>}
      {!order && !missing && <p className="p-10 text-center text-espresso-soft">กำลังโหลด...</p>}
      {order && (
        <div className="space-y-4 px-6">
          <section className="rounded-3xl bg-espresso p-6 text-cream">
            <p className="text-xs text-cream/55">สถานะ</p>
            <p className="serif mt-2 text-[32px] font-semibold leading-none">{statusLabel[order.status]}</p>
            <p className="mt-2 text-sm text-cream/70">
              {order.mode === 'pickup' ? `รับที่ ${order.store ?? ''}` : 'จัดส่งถึงที่อยู่'}
              {order.status === 'ready' && (order.mode === 'pickup' ? ' · มารับได้เลย' : ' · กำลังออกไปส่ง')}
            </p>
            {order.status !== 'cancelled' && (
              <ol className="mt-6 grid grid-cols-4 gap-1.5">
                {steps.map((st, i) => (
                  <li key={st}>
                    <span className={`block h-1 rounded-full ${i <= idx ? 'bg-clay' : 'bg-cream/15'}`} />
                    <span className={`mt-2 block text-[11px] ${i <= idx ? 'text-cream' : 'text-cream/45'}`}>{stepLabel[st]}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
          {order.payment_method === 'promptpay' && order.status !== 'cancelled' && (
            <PromptPayPanel order={order} onChange={(p) => setOrder((o) => (o ? { ...o, ...p } : o))} />
          )}
          <section className="rounded-3xl bg-white p-5 shadow-soft">
            <p className="eyebrow mb-4 text-espresso">รายการ</p>
            <OrderItems items={order.items} />
            <dl className="mt-4 space-y-1.5 border-t border-dashed border-espresso/20 pt-3 text-sm">
              {order.discount > 0 && <div className="flex justify-between text-sage"><dt>ส่วนลด</dt><dd className="num">−฿{order.discount}</dd></div>}
              {!!order.delivery_fee && <div className="flex justify-between"><dt className="text-espresso-soft">ค่าส่ง</dt><dd className="num">฿{order.delivery_fee}</dd></div>}
              {order.payment_method && <div className="flex justify-between"><dt className="text-espresso-soft">ชำระด้วย</dt><dd>{paymentLabel[order.payment_method]}{order.payment_status === 'paid' && ' · ชำระแล้ว'}</dd></div>}
              <div className="flex items-baseline justify-between pt-1"><dt className="font-medium">ยอดชำระ</dt><dd className="serif text-2xl num">฿{order.total}</dd></div>
            </dl>
          </section>
          {!supabase && <p className="text-center text-xs text-espresso-soft">โหมดทดลอง: ยังไม่ได้เชื่อมฐานข้อมูล ออเดอร์นี้เก็บในเครื่องเท่านั้น</p>}
        </div>
      )}
    </div>
  )
}
