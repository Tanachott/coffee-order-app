import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight, ChevronRight, Moon, CircleHelp, FileText, Info, MessageSquareHeart, Pencil, Plus, Receipt, Settings, ShieldCheck, Sparkles, Ticket,
  type LucideIcon,
} from 'lucide-react'
import { useStore } from '../store'
import { SHOP_NAME } from '../data'
import TopBar from '../components/TopBar'
import { CountUp } from '../lib/useCountUp'
import { useTheme, type ThemePref } from '../lib/theme'

type Item = { label: string; Icon: LucideIcon; tone: string; to?: string }
const groups: { title: string; items: Item[] }[] = [
  {
    title: 'การสั่งซื้อและสิทธิพิเศษ',
    items: [
      { label: 'ออเดอร์ของฉัน', Icon: Receipt, tone: 'bg-clay-soft text-clay', to: '/orders' },
      { label: 'แต้มและภารกิจ', Icon: Sparkles, tone: 'bg-sage-soft text-sage', to: '/rewards' },
      { label: 'คูปองของฉัน', Icon: Ticket, tone: 'bg-clay-soft text-clay', to: '/rewards' },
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
  const theme = useTheme()
  const initials = state.userName.replace(/^คุณ/, '').trim().slice(0, 1) || '☕'

  return (
    <div className="pb-6">
      <TopBar title="บัญชีของฉัน" subtitle="สมาชิก Mellow" />

      <section className="mx-6 flex items-center gap-4">
        <span className="serif grid h-16 w-16 shrink-0 place-items-center rounded-full bg-cream-deep text-2xl">{initials}</span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setName(draft.trim() || state.userName); setEditing(false) }}>
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full border-b border-espresso bg-transparent py-1.5 outline-none" />
              <button className="rounded-full bg-espresso px-4 text-sm text-cream">บันทึก</button>
            </form>
          ) : (
            <p className="serif truncate text-2xl">{state.userName}</p>
          )}
          <p className="truncate text-sm text-espresso-soft">ระดับ Bean · {state.points} แต้ม</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} aria-label="แก้ไขชื่อ" className="grid h-10 w-10 place-items-center rounded-full border border-espresso/15">
            <Pencil size={15} />
          </button>
        )}
      </section>

      {/* วอลเล็ต */}
      <section className="mx-6 mt-6 rounded-3xl bg-roast p-6 text-paper">
        <div className="flex items-start justify-between">
          <p className="text-[11px] uppercase tracking-caps text-paper/55">Mellow Wallet</p>
          <span className="serif text-sm italic text-paper/60">Mellow Roast</span>
        </div>
        <p className="serif mt-4 text-[40px] leading-none num"><CountUp value={state.balance} decimals={2} prefix="฿" /></p>
        <div className="mt-6 flex items-center justify-between border-t border-paper/15 pt-4">
          <p className="text-sm text-paper/70 num">{state.points} แต้ม · {state.stamps}/10 ดวง</p>
          <button onClick={() => { topUp(100); notify('เติมเงิน 100 บาทแล้ว (ตัวอย่าง)') }}
            className="flex items-center gap-1 rounded-full bg-paper px-4 py-2 text-sm font-medium text-roast">
            <Plus size={15} /> เติมเงิน
          </button>
        </div>
      </section>

      {/* ธีม */}
      <section className="mx-6 mt-8">
        <h2 className="eyebrow mb-3 flex items-center gap-1.5 text-espresso"><Moon size={14} /> ธีมของแอป</h2>
        <div className="grid grid-cols-3 rounded-full border border-espresso/15 p-1 text-sm">
          {([['light', 'สว่าง'], ['dark', 'มืด'], ['system', 'ตามเครื่อง']] as [ThemePref, string][]).map(([k, label]) => (
            <button key={k} onClick={() => theme.setPref(k)} className={`rounded-full py-2 transition ${theme.pref === k ? 'bg-espresso text-cream' : 'text-espresso-soft'}`}>{label}</button>
          ))}
        </div>
      </section>

      {groups.map((g) => (
        <section key={g.title} className="mx-6 mt-8">
          <h2 className="eyebrow mb-1 text-espresso">{g.title}</h2>
          <ul>
            {g.items.map(({ label, Icon, to }) => (
              <li key={label} className="border-b border-espresso/10">
                <button onClick={() => (to ? nav(to) : notify(`${label} (ตัวอย่าง)`))} className="flex w-full items-center gap-3.5 py-3.5 text-left">
                  <Icon size={19} strokeWidth={1.6} className="text-espresso-soft" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight size={17} className="text-espresso-soft/70" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <button onClick={() => nav('/admin')} className="mx-auto mt-8 flex items-center gap-1 text-xs text-espresso-soft underline underline-offset-4">
        สำหรับผู้จัดการร้าน <ArrowUpRight size={12} />
      </button>
      <p className="eyebrow mt-3 text-center">{SHOP_NAME} · คั่วเองทุกสัปดาห์</p>
    </div>
  )
}
