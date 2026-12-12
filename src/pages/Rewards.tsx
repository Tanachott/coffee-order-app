import { useState } from 'react'
import { CalendarCheck, Coffee, Gift, Ticket } from 'lucide-react'
import { useStore } from '../store'
import { checkInRewards } from '../data'
import TopBar from '../components/TopBar'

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
    <div>
      <TopBar title="สะสมแต้ม" subtitle="ยิ่งดื่ม ยิ่งได้" />

      {/* บัตรแต้ม + แสตมป์ 10 ช่อง */}
      <section className="mx-6 rounded-blob bg-espresso p-5 text-cream shadow-soft">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-cream/70">แต้มสะสม</p>
            <p className="text-4xl font-semibold">{state.points}</p>
          </div>
          <p className="text-sm text-cream/70">แสตมป์ {state.stamps}/10</p>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className={`grid aspect-square place-items-center rounded-2xl ${i < state.stamps ? 'bg-clay' : 'border border-dashed border-cream/30'}`}>
              {i < state.stamps ? <Coffee size={18} /> : i === 9 ? <Gift size={18} className="text-cream/40" /> : null}
            </span>
          ))}
        </div>
      </section>

      <div className="mx-6 mt-6 flex rounded-2xl bg-cream-deep p-1">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 rounded-xl py-2 text-sm ${tab === t ? 'bg-white font-medium shadow-sm' : 'text-espresso-soft'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'ภารกิจ' && (
        <div className="px-6">
          <section className="mt-4 rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2">
              <CalendarCheck size={20} className="text-sage" />
              <h2 className="font-semibold">เช็คอิน 7 วัน</h2>
              <span className="ml-auto text-xs text-espresso-soft">วันที่ 7 รับ {checkInRewards[6]} แต้ม</span>
            </div>
            <div className="mt-4 flex items-end gap-1.5">
              {checkInRewards.map((r, i) => {
                const done = i < state.checkInDay
                const isNext = i === nextIdx && !checkedInToday
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className={`grid w-full place-items-center rounded-xl text-xs ${i === 6 ? 'h-14' : 'h-11'} ${
                        done ? 'bg-sage text-white' : isNext ? 'bg-clay-soft font-semibold text-clay ring-2 ring-clay' : 'bg-cream-deep text-espresso-soft'
                      }`}
                    >
                      {done ? '✓' : `+${r}`}
                    </span>
                    <span className="text-[11px] text-espresso-soft">D{i + 1}</span>
                  </div>
                )
              })}
            </div>
            <button
              disabled={checkedInToday}
              onClick={() => { checkIn(nextReward); notify(`เช็คอินแล้ว +${nextReward} แต้ม`) }}
              className="mt-4 w-full rounded-2xl bg-sage py-3 font-medium text-white disabled:bg-cream-deep disabled:text-espresso-soft"
            >
              {checkedInToday ? 'วันนี้เช็คอินแล้ว พรุ่งนี้มาใหม่นะ' : `เช็คอินรับ ${nextReward} แต้ม`}
            </button>
          </section>

          <h2 className="mt-6 font-semibold">ภารกิจพิเศษ</h2>
          <ul className="mt-3 space-y-3">
            {missions.map((m) => (
              <li key={m.id} className="rounded-3xl bg-white p-4 shadow-soft">
                <div className="flex justify-between">
                  <p className="font-medium">{m.title}</p>
                  <span className="text-sm text-espresso-soft">{m.progress}/{m.goal}</span>
                </div>
                <p className="text-sm text-espresso-soft">{m.desc}</p>
                <div className="mt-3 h-2 rounded-full bg-cream-deep">
                  <div className="h-2 rounded-full bg-clay" style={{ width: `${(m.progress / m.goal) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === 'แลกแต้ม' && (
        <ul className="mt-4 space-y-3 px-6">
          {redeemables.map((r) => (
            <li key={r.id} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-soft">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-clay-soft text-clay"><Ticket size={22} /></span>
              <div className="flex-1">
                <p className="font-medium">{r.name}</p>
                <p className="text-sm text-espresso-soft">{r.cost} แต้ม</p>
              </div>
              <button
                disabled={state.points < r.cost}
                onClick={() => {
                  addPoints(-r.cost)
                  setMine((m) => [...m, r.name])
                  notify(`แลก ${r.name} สำเร็จ`)
                }}
                className="rounded-xl bg-espresso px-4 py-2 text-sm text-cream disabled:bg-cream-deep disabled:text-espresso-soft"
              >
                แลก
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'คูปองของฉัน' && (
        <div className="px-6 pt-4">
          {mine.length === 0 ? (
            <p className="py-16 text-center text-espresso-soft">ยังไม่มีคูปอง ลองเช็คอินสะสมแต้มดูนะ</p>
          ) : (
            <ul className="space-y-3">
              {mine.map((m, i) => (
                <li key={i} className="rounded-3xl border-2 border-dashed border-clay bg-clay-soft/50 p-4 font-medium">🎟️ {m}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
