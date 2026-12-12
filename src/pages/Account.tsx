import { useState, type ComponentType } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { SHOP_NAME } from '../data'
import PageHeader from '../components/PageHeader'
import Cup from '../components/Cup'
import { MascotCup } from '../components/Illustrations'
import {
  BulbIcon, ChatIcon, ChevronRight, CogIcon, GearIcon, GiftIcon, HandshakeIcon, PencilIcon, PlusIcon,
  ReceiptIcon, SparkIcon, StarCoinIcon, VoucherIcon,
} from '../components/Icons'

type Item = { label: string; Icon: ComponentType<{ className?: string }>; to?: string }
const sections: { title: string; items: Item[] }[] = [
  { title: 'สั่งซื้อ', items: [{ label: 'ออเดอร์', Icon: ReceiptIcon, to: '/cart' }] },
  {
    title: 'พิเศษสำหรับคุณ',
    items: [
      { label: 'ภารกิจและรางวัล', Icon: StarCoinIcon, to: '/rewards' },
      { label: 'บัตรกำนัลของฉัน', Icon: VoucherIcon, to: '/rewards' },
      { label: 'บัตรของขวัญ', Icon: GiftIcon, to: '/gift' },
    ],
  },
  {
    title: 'คุณต้องการความช่วยเหลือหรือไม่',
    items: [
      { label: 'ศูนย์ช่วยเหลือ', Icon: ChatIcon },
      { label: 'คำติชม', Icon: SparkIcon },
      { label: 'การตั้งค่า', Icon: CogIcon },
    ],
  },
  {
    title: 'ทั่วไป',
    items: [
      { label: 'ข้อกำหนดและเงื่อนไข', Icon: HandshakeIcon },
      { label: 'ประกาศเกี่ยวกับความเป็นส่วนตัว', Icon: HandshakeIcon },
      { label: `เกี่ยวกับ ${SHOP_NAME}`, Icon: BulbIcon },
    ],
  },
]

export default function Account() {
  const { state, topUp, setName, notify } = useStore()
  const nav = useNavigate()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(state.userName)

  return (
    <div className="min-h-full bg-white pb-8">
      <PageHeader title="บัญชีผู้ใช้" right={<button aria-label="ตั้งค่า"><GearIcon /></button>} />

      <section className="flex items-center gap-5 px-8 pt-8">
        <div className="relative h-24 w-24 shrink-0">
          <MascotCup />
          <button onClick={() => setEditing(true)} aria-label="แก้ไขโปรไฟล์" className="absolute -right-1 -top-1 grid h-9 w-9 place-items-center rounded-full bg-white shadow-card">
            <PencilIcon />
          </button>
        </div>
        <div className="min-w-0">
          <span className="rounded-full bg-sky px-3 py-1 text-xs text-white">เลือกอวาตาร์ของคุณ</span>
          {editing ? (
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => { e.preventDefault(); setName(draft.trim() || state.userName); setEditing(false) }}
            >
              <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} className="w-full rounded-lg bg-page px-3 py-1 outline-none" />
              <button className="rounded-lg bg-navy px-3 text-sm text-white">บันทึก</button>
            </form>
          ) : (
            <p className="mt-2 truncate text-xl font-bold">{state.userName}</p>
          )}
          <p className="truncate text-slate-600">customer@example.com</p>
        </div>
      </section>

      <section className="mx-5 mt-6 rounded-2xl p-5 shadow-card ring-1 ring-slate-100">
        <div className="flex items-center gap-4 border-b-4 border-slate-100 pb-5">
          <span className="grid h-28 w-28 shrink-0 place-items-center rounded-full bg-navy-soft">
            <Cup color="" hot className="h-28 w-24" />
          </span>
          <div>
            <p className="text-slate-400">ยอดคงเหลือ <sup className="text-latte">ใหม่!</sup></p>
            <p className="my-1 text-2xl font-bold">฿ {state.balance.toFixed(2)}</p>
            <button
              onClick={() => { topUp(100); notify('เติมเงิน 100 บาทแล้ว (ตัวอย่าง)') }}
              className="flex items-center gap-2 rounded-full px-5 py-2 font-bold ring-2 ring-navy"
            >
              <PlusIcon /> เติมเงิน
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x-4 divide-slate-100 pt-4">
          <button onClick={() => nav('/rewards')} className="text-left">
            <p className="text-sm">คะแนน <span className="text-xs text-sky">เช็คอินรายวัน</span></p>
            <p className="mt-2 flex items-center gap-2 text-2xl">{state.points} คะแนน <ChevronRight className="h-5 w-5 text-slate-300" /></p>
          </button>
          <div className="text-center">
            <p className="text-sm">Easy Goer</p>
            <p className="mt-2 text-2xl">{state.stamps} / 10 🥤</p>
          </div>
        </div>
      </section>

      {sections.map((s) => (
        <section key={s.title} className="mx-5 mt-8">
          <h2 className="mb-2 text-lg font-bold">{s.title}</h2>
          <ul className="border-t border-slate-200">
            {s.items.map(({ label, Icon, to }) => (
              <li key={label} className="border-b border-slate-200">
                <button
                  onClick={() => (to ? nav(to) : notify(`${label} (ตัวอย่าง)`))}
                  className="flex w-full items-center gap-5 px-2 py-5 text-left"
                >
                  <Icon className="h-8 w-8 shrink-0" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
