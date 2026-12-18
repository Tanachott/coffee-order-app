import { useCallback, useEffect, useState } from 'react'
import { Printer, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { normOrder, statusLabel, type Order, type OrderStatus } from '../lib/db'
import PaymentInfo from './PaymentInfo'
import OrderItems from '../components/OrderItems'
import { Btn, Card, Input, Modal } from './ui'
import { printTicket } from './print'

const ymd = (d: Date) => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10)
const statusTone: Record<OrderStatus, string> = {
  received: 'bg-clay-soft text-clay-dark', preparing: 'bg-cream-deep', ready: 'bg-sage-soft text-sage',
  completed: 'bg-sage text-white', cancelled: 'bg-red-50 text-red-700',
}

export default function OrderHistory() {
  const [from, setFrom] = useState(ymd(new Date(Date.now() - 6 * 86400e3)))
  const [to, setTo] = useState(ymd(new Date()))
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [list, setList] = useState<Order[]>([])
  const [open, setOpen] = useState<Order | null>(null)

  const load = useCallback(async () => {
    let query = supabase!.from('orders').select('*')
      .gte('created_at', new Date(`${from}T00:00:00+07:00`).toISOString())
      .lte('created_at', new Date(`${to}T23:59:59+07:00`).toISOString())
      .order('created_at', { ascending: false }).limit(500)
    if (status) query = query.eq('status', status)
    const term = q.trim()
    if (term) query = /^\d+$/.test(term) ? query.or(`order_no.eq.${term},phone.ilike.%${term}%`) : query.ilike('customer_name', `%${term}%`)
    const { data } = await query
    setList((data ?? []).map(normOrder))
  }, [from, to, q, status])
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t) }, [load])

  const change = async (o: Order, s: OrderStatus) => {
    if (s === 'cancelled' && !window.confirm(`ยกเลิกออเดอร์ #${o.order_no}? (ถ้าลูกค้าจ่ายแล้ว อย่าลืมคืนเงิน)`)) return
    const { error } = await supabase!.rpc('set_order_status', { p_id: o.id, p_status: s })
    if (error) return window.alert(error.message)
    setOpen({ ...o, status: s }); load()
  }

  return (
    <div>
      <h1 className="serif text-[28px] font-semibold">ประวัติออเดอร์</h1>
      <Card className="mt-4 flex flex-wrap items-center gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-sand bg-white px-3">
          <Search size={16} className="text-espresso-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ค้นหา เลขออเดอร์ / ชื่อ / เบอร์โทร" className="h-10 flex-1 outline-none" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | '')} className="h-10 rounded-xl border border-sand bg-white px-2">
          <option value="">ทุกสถานะ</option>
          {(Object.keys(statusLabel) as OrderStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
        </select>
        <Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="w-36" />
        <Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="w-36" />
      </Card>
      <p className="mt-3 text-sm text-espresso-soft">{list.length} ออเดอร์{list.length === 500 && ' (แสดง 500 รายการแรก)'}</p>
      <div className="mt-2 overflow-x-auto rounded-2xl bg-white shadow-soft">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-cream-deep/60 text-left text-espresso-soft">
            <tr><th className="px-3 py-2">#</th><th>เวลา</th><th>ลูกค้า</th><th>สาขา</th><th>รายการ</th><th className="text-right">ยอด</th><th className="px-3">สถานะ</th></tr>
          </thead>
          <tbody>
            {list.map((o) => (
              <tr key={o.id} onClick={() => setOpen(o)} className="cursor-pointer border-t border-cream-deep hover:bg-cream">
                <td className="px-3 py-2 font-semibold">{o.order_no}</td>
                <td>{new Date(o.created_at).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                <td>{o.customer_name}</td>
                <td>{o.store}{o.mode === 'delivery' && ' 🛵'}</td>
                <td className="max-w-[220px] truncate">{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</td>
                <td className="text-right">฿{o.total}{o.payment_status === 'paid' ? ' ✓' : o.payment_status === 'pending' ? ' ⏳' : ''}</td>
                <td className="px-3"><span className={`rounded-lg px-2 py-0.5 text-xs ${statusTone[o.status]}`}>{statusLabel[o.status]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <Modal title={`ออเดอร์ #${open.order_no}`} onClose={() => setOpen(null)}>
          <p className="text-sm text-espresso-soft">
            {new Date(open.created_at).toLocaleString('th-TH')} · {open.mode === 'pickup' ? 'รับเอง' : 'จัดส่ง'} · {open.store}<br />
            {open.customer_name} {open.phone && `· ${open.phone}`} 
          </p>
          <PaymentInfo order={open} onChanged={(p: Partial<Order>) => setOpen({ ...open, ...p })} />
          {open.address && <p className="mt-2 rounded-lg bg-white p-2 text-sm">📍 {open.address}</p>}
          <div className="mt-4 rounded-2xl bg-white p-4"><OrderItems items={open.items} /></div>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between"><dt>ยอดรวม</dt><dd>฿{open.subtotal}</dd></div>
            {open.discount > 0 && <div className="flex justify-between"><dt>ส่วนลด {open.promo_code}</dt><dd>-฿{open.discount}</dd></div>}
            {!!open.delivery_fee && <div className="flex justify-between"><dt>ค่าส่ง</dt><dd>฿{open.delivery_fee}</dd></div>}
            <div className="flex justify-between text-lg font-semibold"><dt>สุทธิ</dt><dd>฿{open.total}</dd></div>
          </dl>
          <p className="mt-4 text-sm font-medium">เปลี่ยนสถานะ</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(statusLabel) as OrderStatus[]).map((s) => (
              <Btn key={s} tone={open.status === s ? 'dark' : s === 'cancelled' ? 'danger' : 'ghost'} onClick={() => open.status !== s && change(open, s)}>{statusLabel[s]}</Btn>
            ))}
          </div>
          <Btn tone="clay" className="mt-4 w-full py-3" onClick={() => printTicket(open)}><Printer size={16} className="mr-1 inline" /> พิมพ์ใบออเดอร์</Btn>
        </Modal>
      )}
    </div>
  )
}
