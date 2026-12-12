import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronRight, CircleHelp, FileText, Gift, Info, MessageSquareHeart, Pencil, Plus, Receipt, Settings, ShieldCheck, Sparkles, Ticket,
  type LucideIcon,
} from 'lucide-react'
import { useStore } from '../store'
import { SHOP_NAME } from '../data'
import TopBar from '../components/TopBar'

type Item = { label: string; Icon: LucideIcon; tone: string; to?: string }
const groups: { title: string; items: Item[] }[] = [
  {
    title: 'การสั่งซื้อและสิทธิพิเศษ',
    items: [
      { label: 'ประวัติออเดอร์', Icon: Receipt, tone: 'bg-clay-soft text-clay', to: '/cart' },
      { label: 'แต้มและภารกิจ', Icon: Sparkles, tone: 'bg-sage-soft text-sage', to: '/rewards' },
      { label: 'คูปองของฉัน', Icon: Ticket, tone: 'bg-clay-soft text-clay', to: '/rewards' },
      { label: 'บัตรของขวัญ', Icon: Gift, tone: 'bg-sage-soft text-sage', to: '/gift' },
    ],
  },
  {
    title: 'ช่วยเหลือ',
    items: [
      { label: 'คำถามที่พบบ่อย', Icon: CircleHelp, tone: 'bg-cream-deep text-espresso' },
      { label: 'ส่งความคิดเห็น', Icon: MessageSquareHeart, tone: 'bg-cream-deep text-espresso' },
      { label: 'ตั้งค่า', Icon: Settings, tone: 'bg-cream-deep text-espresso' },
    ],
  },
  {
    title: 'อื่นๆ',
    items: [
      { label: 'ข้อกำหนดการใช้งาน', Icon: FileText, tone: 'bg-cream-deep text-espresso' },
      { label: 'นโยบายความเป็นส่วนตัว', Icon: ShieldCheck, tone: 'bg-cream-deep text-espresso' },
      { label: `เกี่ยวกับ ${SHOP_NAME}`, Icon: Info, tone: 'bg-cream-deep text-espresso' },
    ],
  },
]

export default function Account() {
  const { state, topUp, setName, notify } = useStore()
  const nav = useNavigate()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(state.userName)
  const initials = state.userName.replace(/^คุณ/, '').trim().slice(0, 1) || '☕'

  return (
    <div>
      <TopBar title="โปรไฟล์" />

      <section className="mx-6 flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-3xl bg-clay text-2xl font-semibold text-white">{initials}</span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setName(draft.trim() || state.userName); setEditing(false) }}>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded-xl bg-white px-3 py-1.5 outline-none" />
              <button className="rounded-xl bg-espresso px-3 text-sm text-cream">บันทึก</button>
            </form>
          ) : (
            <p className="truncate text-xl font-semibold">{state.userName}</p>
          )}
          <p className="truncate text-sm text-espresso-soft">สมาชิกระดับ Bean · customer@example.com</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} aria-label="แก้ไขชื่อ" className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-soft">
            <Pencil size={16} />
          </button>
        )}
      </section>

      {/* วอลเล็ตแบบบัตร */}
      <section className="relative mx-6 mt-6 overflow-hidden rounded-blob bg-gradient-to-br from-clay to-clay-dark p-5 text-white shadow-soft">
        <span className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10" />
        <span className="absolute -right-4 -top-12 h-28 w-28 rounded-full bg-white/10" />
        <p className="text-sm opacity-80">Mellow Wallet</p>
        <p className="mt-1 text-3xl font-semibold">฿{state.balance.toFixed(2)}</p>
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm opacity-90">{state.points} แต้ม · {state.stamps}/10 แสตมป์</p>
          <button onClick={() => { topUp(100); notify('เติมเงิน 100 บาทแล้ว (ตัวอย่าง)') }}
            className="flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-sm font-medium text-clay">
            <Plus size={16} /> เติมเงิน
          </button>
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.title} className="mx-6 mt-6">
          <h2 className="mb-2 text-sm text-espresso-soft">{g.title}</h2>
          <ul className="overflow-hidden rounded-3xl bg-white shadow-soft">
            {g.items.map(({ label, Icon, tone, to }, i) => (
              <li key={label} className={i > 0 ? 'border-t border-cream-deep' : ''}>
                <button onClick={() => (to ? nav(to) : notify(`${label} (ตัวอย่าง)`))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><Icon size={18} /></span>
                  <span className="flex-1">{label}</span>
                  <ChevronRight size={18} className="text-espresso-soft" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="py-6 text-center text-xs text-espresso-soft">{SHOP_NAME} · เวอร์ชันตัวอย่าง</p>
    </div>
  )
}
