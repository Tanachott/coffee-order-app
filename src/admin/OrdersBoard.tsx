import { useCallback, useEffect, useRef, useState } from 'react'
import { Bike, Phone, Printer, Store, X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { normOrder, statusLabel, type Order, type OrderStatus } from '../lib/db'
import { paymentLabel } from '../data'
import { useAdmin } from './AdminContext'
import { printTicket } from './print'
import OrderItems from '../components/OrderItems'
import { Btn } from './ui'

const columns: { status: OrderStatus; tone: string }[] = [
  { status: 'received', tone: 'bg-clay text-white' },
  { status: 'preparing', tone: 'bg-espresso text-cream' },
  { status: 'ready', tone: 'bg-sage text-white' },
]
const next: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  received: { to: 'preparing', label: 'เริ่มทำ' },
  preparing: { to: 'ready', label: 'พร้อมรับ' },
  ready: { to: 'completed', label: 'ลูกค้ารับแล้ว' },
}

// เสียงแจ้งเตือนออเดอร์ใหม่ (สร้างเสียงเอง ไม่ต้องใช้ไฟล์)
function beep() {
  try {
    const ctx = new AudioContext()
    ;[0, 0.18].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination)
      g.gain.setValueAtTime(0.2, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.15)
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.15)
    })
  } catch { /* เบราว์เซอร์ไม่อนุญาตเสียง */ }
}

export default function OrdersBoard() {
  const { isOwner } = useAdmin()
  const [orders, setOrders] = useState<Order[]>([])
  const [showDone, setShowDone] = useState(false)
  const [live, setLive] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const known = useRef<Set<string> | null>(null)

  const load = useCallback(async () => {
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { data, error } = await supabase!.from('orders').select('*').gte('created_at', since).order('created_at', { ascending: true })
    if (error || !data) return
    const list = data.map(normOrder)
    if (known.current) {
      const fresh = list.filter((o) => !known.current!.has(o.id))
      if (fresh.length) { beep(); setFlash(`ออเดอร์ใหม่ #${fresh.map((o) => o.order_no).join(', #')}`) }
    }
    known.current = new Set(list.map((o) => o.id))
    setOrders(list)
  }, [])

  useEffect(() => {
    load()
    // Realtime: มีออเดอร์ใหม่/เปลี่ยนสถานะ → โหลดใหม่ทันที
    const ch = supabase!
      .channel('orders-board')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .subscribe((s) => setLive(s === 'SUBSCRIBED'))
    const t = setInterval(load, 30000) // สำรองกรณี realtime หลุด
    return () => { supabase!.removeChannel(ch); clearInterval(t) }
  }, [load])

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 6000)
    return () => clearTimeout(t)
  }, [flash])

  const setStatus = async (id: string, status: OrderStatus) => {
    setOrders((xs) => xs.map((o) => (o.id === id ? { ...o, status } : o)))
    const { error } = await supabase!.rpc('set_order_status', { p_id: id, p_status: status })
    if (error) { alertError(error.message); load() }
  }

  const done = orders.filter((o) => o.status === 'completed' || o.status === 'cancelled').reverse()
  const todayTotal = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">ออเดอร์เข้า</h1>
          <p className="text-sm text-espresso-soft">
            <span className={`mr-1 inline-block h-2 w-2 rounded-full ${live ? 'bg-sage' : 'bg-sand'}`} />
            {live ? 'อัปเดตสด' : 'กำลังเชื่อมต่อ...'} · 24 ชม.ล่าสุด {orders.length} ออเดอร์{isOwner && ` · ยอด ฿${todayTotal.toLocaleString()}`}
          </p>
        </div>
        <Btn tone="ghost" onClick={beep}>ทดสอบเสียง</Btn>
      </div>
      {flash && <div className="mt-4 animate-pulse rounded-2xl bg-clay p-4 text-center text-lg font-semibold text-white">🔔 {flash}</div>}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {columns.map((c) => {
          const list = orders.filter((o) => o.status === c.status)
          return (
            <section key={c.status} className="rounded-3xl bg-cream-deep/60 p-3">
              <h2 className={`mb-3 flex items-center justify-between rounded-2xl px-4 py-2 font-semibold ${c.tone}`}>
                {statusLabel[c.status]} <span>{list.length}</span>
              </h2>
              <div className="space-y-3">
                {list.length === 0 && <p className="py-6 text-center text-sm text-espresso-soft">ไม่มี</p>}
                {list.map((o) => <OrderCard key={o.id} order={o} onStatus={setStatus} />)}
              </div>
            </section>
          )
        })}
      </div>

      <button onClick={() => setShowDone((v) => !v)} className="mt-6 text-sm text-clay underline">
        {showDone ? 'ซ่อน' : 'ดู'}ออเดอร์ที่จบแล้ว ({done.length})
      </button>
      {showDone && (
        <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {done.map((o) => <OrderCard key={o.id} order={o} onStatus={setStatus} />)}
        </div>
      )}
    </div>
  )
}

export function OrderCard({ order: o, onStatus }: { order: Order; onStatus: (id: string, s: OrderStatus) => void }) {
  const n = next[o.status]
  const mins = Math.round((Date.now() - new Date(o.created_at).getTime()) / 60000)
  return (
    <article className={`rounded-2xl bg-white p-4 shadow-soft ${o.status === 'cancelled' ? 'opacity-60' : ''}`}>
      <header className="flex items-start justify-between">
        <div>
          <p className="text-xl font-semibold">#{o.order_no} <span className="text-base font-normal">{o.customer_name}</span></p>
          <p className="flex items-center gap-1 text-xs text-espresso-soft">
            {o.mode === 'pickup' ? <><Store size={14} /> รับเอง · {o.store}</> : <><Bike size={14} /> จัดส่ง</>}
            · {new Date(o.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} ({mins} นาทีก่อน)
          </p>
        </div>
        <span className="font-semibold">฿{o.total}</span>
      </header>
      {o.mode === 'delivery' && o.address && <p className="mt-2 rounded-lg bg-cream p-2 text-xs">📍 {o.address}</p>}
      {o.phone && <a href={`tel:${o.phone}`} className="mt-1 flex items-center gap-1 text-xs text-clay"><Phone size={12} /> {o.phone}</a>}
      <div className="mt-3 border-t border-cream-deep pt-3"><OrderItems items={o.items} dark /></div>
      {o.promo_code && <p className="mt-2 text-xs text-sage">โค้ด {o.promo_code} ลด ฿{o.discount}</p>}
      <p className="mt-1 text-xs text-espresso-soft">{o.payment_method && paymentLabel[o.payment_method]}{!!o.delivery_fee && ` · ค่าส่ง ฿${o.delivery_fee}`}</p>
      {/* ปุ่มหลักยืดหด ส่วนปุ่มพิมพ์/ยกเลิกเป็นไอคอนเล็ก → ไม่ล้นการ์ดแม้คอลัมน์แคบ */}
      <footer className="mt-3 flex items-center gap-2">
        {n && <Btn tone="clay" className="min-w-0 flex-1 !whitespace-normal leading-tight" onClick={() => onStatus(o.id, n.to)}>{n.label}</Btn>}
        <Btn tone="ghost" className="shrink-0 !px-2.5" aria-label="พิมพ์ใบออเดอร์" title="พิมพ์ใบออเดอร์" onClick={() => printTicket(o)}><Printer size={16} /></Btn>
        {o.status !== 'completed' && o.status !== 'cancelled' && (
          <Btn tone="danger" className="shrink-0 !px-2.5" aria-label="ยกเลิกออเดอร์" title="ยกเลิกออเดอร์" onClick={() => confirmCancel() && onStatus(o.id, 'cancelled')}><X size={16} /></Btn>
        )}
        {(o.status === 'completed' || o.status === 'cancelled') && <span className="text-sm text-espresso-soft">{statusLabel[o.status]}</span>}
      </footer>
    </article>
  )
}

const confirmCancel = () => window.confirm('ยกเลิกออเดอร์นี้?')
const alertError = (m: string) => window.alert(`บันทึกไม่สำเร็จ: ${m}`)
