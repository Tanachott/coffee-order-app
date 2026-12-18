import { useCallback, useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { normOrder } from '../lib/db'
import { paymentLabel } from '../data'
import { Btn, Card, Input } from './ui'
import { downloadCsv } from './print'

type Summary = {
  orders: number; gross: number; discount: number; net: number; avg: number; cups: number; cancelled: number
  pickup: number; delivery: number; delivery_fee: number; cash: number; transfer: number; promptpay?: number
}
type Day = { date: string; orders: number; gross: number; discount: number; net: number }
type Hour = { hour: number; orders: number; net: number }
type Top = { name: string; qty: number; revenue: number }
type Report = { summary: Summary; daily: Day[]; hours: Hour[]; top: Top[] }

// วันที่ตามเวลาไทย รูปแบบ YYYY-MM-DD
const ymd = (d: Date) => new Date(d.getTime() + 7 * 3600e3).toISOString().slice(0, 10)
const addDays = (n: number) => ymd(new Date(Date.now() + n * 86400e3))
const baht = (n: number) => `฿${Math.round(n).toLocaleString('th-TH')}`
const presets = [
  { label: 'วันนี้', from: () => addDays(0) },
  { label: '7 วัน', from: () => addDays(-6) },
  { label: '30 วัน', from: () => addDays(-29) },
  { label: 'เดือนนี้', from: () => addDays(0).slice(0, 8) + '01' },
]

export default function ReportsAdmin() {
  const [from, setFrom] = useState(addDays(-6))
  const [to, setTo] = useState(addDays(0))
  const [r, setR] = useState<Report | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [table, setTable] = useState(false)

  const load = useCallback(async () => {
    const { data, error } = await supabase!.rpc('sales_report', { p_from: from, p_to: to })
    if (error) return setErr(error.message)
    const d = data as Report
    const num = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' && k !== 'date' && k !== 'name' ? Number(v) : v])) as T
    setR({ summary: num(d.summary), daily: d.daily.map(num), hours: d.hours.map(num), top: d.top.map(num) })
    setErr(null)
  }, [from, to])
  useEffect(() => { load() }, [load])

  const exportOrders = async () => {
    const start = new Date(`${from}T00:00:00+07:00`).toISOString(), end = new Date(`${to}T23:59:59+07:00`).toISOString()
    const { data } = await supabase!.from('orders').select('*').gte('created_at', start).lte('created_at', end).order('created_at')
    const rows = (data ?? []).map(normOrder).map((o) => [
      o.order_no, new Date(o.created_at).toLocaleString('th-TH'), o.store, o.mode === 'pickup' ? 'รับเอง' : 'จัดส่ง', o.customer_name, o.phone,
      o.items.map((i) => `${i.qty}x ${i.name}`).join(' | '), o.subtotal, o.discount, o.promo_code, o.delivery_fee, o.total,
      o.payment_method ? paymentLabel[o.payment_method] : '', o.status,
    ])
    downloadCsv(`orders_${from}_${to}.csv`, ['เลขที่', 'เวลา', 'สาขา', 'รูปแบบ', 'ลูกค้า', 'โทร', 'รายการ', 'ยอดรวม', 'ส่วนลด', 'โค้ด', 'ค่าส่ง', 'ยอดสุทธิ', 'ชำระด้วย', 'สถานะ'], rows)
  }
  const exportDaily = () => r && downloadCsv(`sales_daily_${from}_${to}.csv`, ['วันที่', 'ออเดอร์', 'ยอดขาย', 'ส่วนลด', 'สุทธิ'], r.daily.map((d) => [d.date, d.orders, d.gross, d.discount, d.net]))

  const s = r?.summary
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="serif text-[28px] font-semibold">ยอดขาย</h1>
          <p className="text-sm text-espresso-soft">ไม่นับออเดอร์ที่ยกเลิก · เวลาไทย</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <Btn key={p.label} tone={from === p.from() && to === addDays(0) ? 'dark' : 'ghost'} onClick={() => { setFrom(p.from()); setTo(addDays(0)) }}>{p.label}</Btn>
          ))}
          <Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="w-36" />
          <span>–</span>
          <Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="w-36" />
        </div>
      </div>
      {err && <p className="mt-4 text-red-700">{err}</p>}

      {s && r && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label="รายได้สุทธิ" value={baht(s.net)} hint="หลังหักส่วนลด รวมค่าส่ง" strong />
            <Kpi label="ออเดอร์" value={s.orders.toLocaleString()} hint={`${s.cups.toLocaleString()} แก้ว/ชิ้น · ยกเลิก ${s.cancelled}`} />
            <Kpi label="เฉลี่ยต่อออเดอร์" value={baht(s.avg)} />
            <Kpi label="ส่วนลดที่ให้ไป" value={baht(s.discount)} hint={`ยอดก่อนส่วนลด ${baht(s.gross)}`} />
          </div>

          <Card className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">รายได้สุทธิรายวัน</h2>
              <div className="flex gap-2">
                <Btn tone="ghost" onClick={() => setTable(!table)}>{table ? 'ดูเป็นกราฟ' : 'ดูเป็นตาราง'}</Btn>
                <Btn tone="ghost" onClick={exportDaily}><Download size={14} className="mr-1 inline" />CSV รายวัน</Btn>
                <Btn tone="dark" onClick={exportOrders}><Download size={14} className="mr-1 inline" />CSV ออเดอร์ทั้งหมด</Btn>
              </div>
            </div>
            {table ? (
              <table className="mt-4 w-full text-sm">
                <thead className="text-left text-espresso-soft"><tr><th className="py-1">วันที่</th><th className="text-right">ออเดอร์</th><th className="text-right">ยอดขาย</th><th className="text-right">ส่วนลด</th><th className="text-right">สุทธิ</th></tr></thead>
                <tbody>{r.daily.map((d) => (
                  <tr key={d.date} className="border-t border-cream-deep"><td className="py-1.5">{thaiDate(d.date)}</td><td className="text-right">{d.orders}</td><td className="text-right">{baht(d.gross)}</td><td className="text-right">{baht(d.discount)}</td><td className="text-right font-medium">{baht(d.net)}</td></tr>
                ))}</tbody>
              </table>
            ) : (
              <Bars data={r.daily.map((d) => ({ key: d.date, label: thaiDate(d.date, true), value: d.net, tip: `${thaiDate(d.date)} · ${baht(d.net)} · ${d.orders} ออเดอร์` }))} />
            )}
          </Card>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card>
              <h2 className="font-semibold">ช่วงเวลาขายดี</h2>
              <p className="text-xs text-espresso-soft">จำนวนออเดอร์ตามชั่วโมง</p>
              <Bars data={r.hours.map((h) => ({ key: String(h.hour), label: `${h.hour}`, value: h.orders, tip: `${h.hour}:00–${h.hour}:59 · ${h.orders} ออเดอร์ · ${baht(h.net)}` }))} height={140} />
            </Card>
            <Card>
              <h2 className="font-semibold">เมนูขายดี</h2>
              <TopList top={r.top} />
            </Card>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="mb-3 font-semibold">วิธีชำระเงิน</h2>
              <Split parts={[{ label: paymentLabel.promptpay, value: s.promptpay ?? 0 }, { label: paymentLabel.transfer, value: s.transfer }, { label: paymentLabel.cash, value: s.cash }]} fmt={baht} />
            </Card>
            <Card>
              <h2 className="mb-3 font-semibold">รับเอง / จัดส่ง</h2>
              <Split parts={[{ label: 'รับเองที่ร้าน', value: s.pickup }, { label: 'จัดส่ง', value: s.delivery }]} fmt={(n) => `${n} ออเดอร์`} />
              <p className="mt-2 text-xs text-espresso-soft">ค่าส่งที่เก็บได้ {baht(s.delivery_fee)}</p>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

const thaiDate = (iso: string, short = false) =>
  new Date(`${iso.slice(0, 10)}T00:00:00+07:00`).toLocaleDateString('th-TH', short ? { day: 'numeric', month: 'short' } : { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' })

function Kpi({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 shadow-soft ${strong ? 'bg-espresso text-cream' : 'bg-white'}`}>
      <p className={`text-sm ${strong ? 'text-cream/70' : 'text-espresso-soft'}`}>{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className={`mt-1 text-xs ${strong ? 'text-cream/60' : 'text-espresso-soft'}`}>{hint}</p>}
    </div>
  )
}

// กราฟแท่งสีเดียว: แท่งบาง ปลายมน 4px ชิดฐาน, เว้น 2px ระหว่างแท่ง, ชี้เพื่อดูตัวเลข
function Bars({ data, height = 180 }: { data: { key: string; label: string; value: number; tip: string }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  const every = Math.ceil(data.length / 12) // ป้ายแกน x ไม่เกิน ~12 ป้าย
  return (
    <div className="relative mt-4">
      <div className="flex items-end gap-[2px] border-b border-sand" style={{ height }} onMouseLeave={() => setHover(null)}>
        {data.map((d, i) => (
          <div key={d.key} className="flex h-full flex-1 cursor-default items-end" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
            <div className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-clay-dark' : 'bg-clay'}`} style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 2 : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] text-[10px] text-espresso-soft">
        {data.map((d, i) => <span key={d.key} className="flex-1 overflow-visible whitespace-nowrap text-center">{i % every === 0 ? d.label : ''}</span>)}
      </div>
      {hover !== null && (
        <div className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg bg-espresso px-2.5 py-1.5 text-xs text-cream shadow-soft"
          style={{ left: `${Math.min(85, Math.max(15, ((hover + 0.5) / data.length) * 100))}%`, transform: 'translate(-50%, 0)' }}>
          {data[hover].tip}
        </div>
      )}
    </div>
  )
}

function TopList({ top }: { top: Top[] }) {
  const max = Math.max(1, ...top.map((t) => t.qty))
  if (!top.length) return <p className="mt-4 text-sm text-espresso-soft">ยังไม่มีข้อมูล</p>
  return (
    <ol className="mt-3 space-y-2">
      {top.map((t, i) => (
        <li key={t.name} className="grid grid-cols-[20px_1fr_auto] items-center gap-2 text-sm">
          <span className="text-espresso-soft">{i + 1}</span>
          <div>
            <div className="flex justify-between"><span className="font-medium">{t.name}</span><span className="text-espresso-soft">{t.qty} แก้ว</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-cream-deep"><div className="h-1.5 rounded-full bg-clay" style={{ width: `${(t.qty / max) * 100}%` }} /></div>
          </div>
          <span className="w-20 text-right">{baht(t.revenue)}</span>
        </li>
      ))}
    </ol>
  )
}

const splitColors = ['bg-espresso', 'bg-sage', 'bg-clay']
function Split({ parts, fmt }: { parts: { label: string; value: number }[]; fmt: (n: number) => string }) {
  const total = parts.reduce((t, p) => t + p.value, 0) || 1
  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-full bg-cream">
        {parts.map((p, i) => p.value > 0 && <div key={p.label} className={splitColors[i]} style={{ width: `${(p.value / total) * 100}%` }} title={`${p.label} ${fmt(p.value)}`} />)}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
        {parts.map((p, i) => (
          <span key={p.label}><span className={`mr-1 inline-block h-2.5 w-2.5 rounded-sm ${splitColors[i]}`} />{p.label} {fmt(p.value)} ({Math.round((p.value / total) * 100)}%)</span>
        ))}
      </div>
    </div>
  )
}
