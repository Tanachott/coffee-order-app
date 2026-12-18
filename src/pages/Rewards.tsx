import { useState } from 'react'
import { Gift } from 'lucide-react'
import { Mark } from '../components/Logo'
import { useStore } from '../store'
import { checkInRewards } from '../data'
import TopBar from '../components/TopBar'
import { CountUp } from '../lib/useCountUp'

const tabs = ['ภารกิจ', 'แลกแต้ม', 'คูปองของฉัน'] as const

const redeemables = [
  { id: 'r1', name: 'ส่วนลด 20 บาท', cost: 15 },
  { id: 'r2', name: 'อัปไซซ์ฟรี', cost: 25 },
  { id: 'r3', name: 'เครื่องดื่มฟรี 1 แก้ว', cost: 60 },
]

const missions = [
  { id: 'm1', title: 'แก้วที่ 3 ของสัปดาห์', desc: 'รับ 5 แต้มพิเศษ', progress: 1, goal: 3 },
  { id: 'm2', title: 'ลองเมนูใหม่', desc: 'สั่ง Peach Cold Brew รับ 3 แต้ม', progress: 0, goal: 1 },
]

export default function Rewards() {
  const { state, checkIn, addPoints, checkedInToday, notify } = useStore()
  const [tab, setTab] = useState<(typeof tabs)[number]>('ภารกิจ')
  const [mine, setMine] = useState<string[]>([])
  const nextIdx = checkedInToday ? state.checkInDay - 1 : state.checkInDay % 7
  const nextReward = checkInRewards[nextIdx]

  return (
    <div className="pb-6">
      <TopBar title="สะสมแต้ม" subtitle="ยิ่งดื่ม ยิ่งได้" />

      {/* บัตรสะสมแบบกระดาษ */}
      <section className="relative mx-6 overflow-hidden rounded-3xl bg-roast p-6 text-paper">
        <div className="flex items-start justify-between">
          <div>
            <p className="serif text-2xl font-semibold">Mellow <i className="font-normal">Card</i></p>
            <p className="mt-1 text-xs text-paper/50">ครบ 10 ดวง แลกฟรี 1 แก้ว</p>
          </div>
          <Mark tone="paper" className="h-9 w-9" />
        </div>
        <div className="mt-6 grid grid-cols-5 gap-2.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ animationDelay: `${i * 40}ms` }} className={`grid aspect-square animate-rise place-items-center rounded-full ${i < state.stamps ? 'bg-clay' : 'border border-dashed border-paper/25'}`}>
              {i < state.stamps ? <Bean /> : i === 9 ? <Gift size={16} strokeWidth={1.6} className="text-paper/40" /> : <span className="text-[11px] text-paper/30 num">{i + 1}</span>}
            </span>
          ))}
        </div>
        <div className="mt-6 flex items-end justify-between border-t border-paper/15 pt-4">
          <div>
            <p className="text-xs text-paper/50">แต้มสะสม</p>
            <p className="serif text-4xl leading-none num"><CountUp value={state.points} /></p>
          </div>
          <p className="text-sm text-paper/70 num">{state.stamps}/10 ดวง</p>
        </div>
      </section>

      <div className="mx-6 mt-6 flex gap-6 border-b border-espresso/10">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 py-3 text-sm ${tab === t ? 'border-espresso font-medium' : 'border-transparent text-espresso-soft'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'ภารกิจ' && (
        <div className="px-6">
          <section className="mt-5 rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-baseline justify-between">
              <h2 className="serif text-xl font-semibold">เช็คอิน 7 วัน</h2>
              <span className="text-xs text-espresso-soft">วันที่ 7 รับ {checkInRewards[6]} แต้ม</span>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {checkInRewards.map((r, i) => {
                const done = i < state.checkInDay
                const isNext = i === nextIdx && !checkedInToday
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span className={`grid aspect-square w-full place-items-center rounded-full text-xs num ${
                      done ? 'bg-espresso text-cream' : isNext ? 'border-2 border-clay font-semibold text-clay-dark' : 'border border-espresso/15 text-espresso-soft'}`}>
                      {done ? '✓' : `+${r}`}
                    </span>
                    <span className="text-[10px] text-espresso-soft num">วัน {i + 1}</span>
                  </div>
                )
              })}
            </div>
            <button
              disabled={checkedInToday}
              onClick={() => { checkIn(nextReward); notify(`เช็คอินแล้ว +${nextReward} แต้ม`) }}
              className="mt-5 h-12 w-full rounded-full bg-espresso text-sm font-medium text-cream disabled:bg-transparent disabled:text-espresso-soft disabled:ring-1 disabled:ring-espresso/15"
            >
              {checkedInToday ? 'วันนี้เช็คอินแล้ว พรุ่งนี้มาใหม่นะ' : `เช็คอินรับ ${nextReward} แต้ม`}
            </button>
          </section>

          <h2 className="eyebrow mt-8 text-espresso">ภารกิจพิเศษ</h2>
          <ul className="mt-2 border-t border-espresso/10">
            {missions.map((m) => (
              <li key={m.id} className="border-b border-espresso/10 py-4">
                <div className="flex justify-between">
                  <p className="font-medium">{m.title}</p>
                  <span className="text-sm text-espresso-soft num">{m.progress}/{m.goal}</span>
                </div>
                <p className="text-sm text-espresso-soft">{m.desc}</p>
                <div className="mt-3 h-1 rounded-full bg-espresso/10">
                  <div className="h-1 rounded-full bg-clay" style={{ width: `${(m.progress / m.goal) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'แลกแต้ม' && (
        <ul className="mx-6 mt-2">
          {redeemables.map((r) => (
            <li key={r.id} className="flex items-center gap-4 border-b border-espresso/10 py-4">
              <span className="serif w-12 text-2xl leading-none num">{r.cost}<span className="block text-[11px] font-sans text-espresso-soft">แต้ม</span></span>
              <p className="flex-1 font-medium">{r.name}</p>
              <button
                disabled={state.points < r.cost}
                onClick={() => {
                  addPoints(-r.cost)
                  setMine((m) => [...m, r.name])
                  notify(`แลก ${r.name} สำเร็จ`)
                }}
                className="rounded-full bg-espresso px-5 py-2 text-sm text-cream disabled:bg-transparent disabled:text-espresso-soft disabled:ring-1 disabled:ring-espresso/15"
              >
                แลก
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'คูปองของฉัน' && (
        <div className="px-6 pt-5">
          {mine.length === 0 ? (
            <p className="py-16 text-center text-espresso-soft">ยังไม่มีคูปอง ลองเช็คอินสะสมแต้มดูนะ</p>
          ) : (
            <ul className="space-y-3">
              {mine.map((m, i) => (
                <li key={i} className="relative flex items-center justify-between overflow-hidden rounded-2xl bg-clay-soft px-5 py-4">
                  <span className="font-medium">{m}</span>
                  <span className="text-xs text-clay-dark">ใช้ได้ 30 วัน</span>
                  <span className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-cream" />
                  <span className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-cream" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function Bean() {
  return (
    <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" aria-hidden>
      <g transform="rotate(-32 12 12)">
        <ellipse cx="12" cy="12" rx="6" ry="9" fill="#f2ece2" />
        <path d="M12 3.5c-3 3.5 3 6 0 8.5s3 5.5 0 8.5" fill="none" stroke="#bf5a30" strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </svg>
  )
}
