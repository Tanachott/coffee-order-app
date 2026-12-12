import { useState } from 'react'
import { useStore } from '../store'
import { checkInRewards } from '../data'
import PageHeader from '../components/PageHeader'
import Cup from '../components/Cup'
import { InfoIcon } from '../components/Icons'

const tabs = ['ภารกิจ', 'แลกรางวัล', 'รางวัลของฉัน'] as const

const redeemables = [
  { id: 'r1', name: 'ส่วนลด 20 บาท', cost: 20 },
  { id: 'r2', name: 'อัปไซซ์ฟรี 1 แก้ว', cost: 35 },
  { id: 'r3', name: 'เครื่องดื่มฟรี 1 แก้ว', cost: 80 },
]

const missions = [
  { id: 'm1', title: 'Three to Free', desc: 'ซื้อครบ 3 แก้ว รับฟรี 1 แก้ว', emoji: '🥤🥤🥤' },
  { id: 'm2', title: 'Early Bird', desc: 'สั่งก่อน 9 โมง รับ 2 คะแนน', emoji: '⏰' },
]

export default function Rewards() {
  const { state, checkIn, addPoints, checkedInToday, notify } = useStore()
  const [tab, setTab] = useState<(typeof tabs)[number]>('ภารกิจ')
  const [mine, setMine] = useState<string[]>([])
  const nextIdx = checkedInToday ? state.checkInDay - 1 : state.checkInDay % 7
  const nextReward = checkInRewards[nextIdx]

  return (
    <div className="min-h-full bg-white pb-8">
      <PageHeader title="ภารกิจและรางวัล" />
      <div className="grid grid-cols-3 border-b-2 border-slate-200">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-0.5 border-b-4 py-4 ${tab === t ? 'border-navy font-bold' : 'border-transparent text-slate-400'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'ภารกิจ' && (
        <>
          <div className="relative mx-auto mt-8 h-64 w-64">
            <svg viewBox="0 0 200 200" className="absolute inset-0">
              <path d="M45 165 A85 85 0 1 1 155 165" fill="none" stroke="#c3c8e6" strokeWidth="5" strokeLinecap="round" />
              <circle cx="45" cy="165" r="8" fill="#fff" stroke="#c3c8e6" strokeWidth="3" />
              <circle cx="155" cy="165" r="8" fill="#fff" stroke="#c3c8e6" strokeWidth="3" />
            </svg>
            <div className="absolute left-1/2 top-10 h-28 w-28 -translate-x-1/2 overflow-visible rounded-full bg-navy">
              <Cup color="" hot className="absolute -top-6 left-1/2 h-32 w-28 -translate-x-1/2" />
            </div>
            <div className="absolute inset-x-0 bottom-0 text-center">
              <p className="text-4xl font-bold underline">{state.points}</p>
              <p>คะแนน</p>
            </div>
          </div>

          <div className="mx-5 mt-8 rounded-2xl p-5 shadow-card ring-1 ring-slate-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg">เช็คอินรายวัน</h2>
              <button aria-label="รายละเอียด" onClick={() => notify('เช็คอินทุกวันติดกัน 7 วัน วันที่ 7 รับ 21 คะแนน')} className="text-slate-400"><InfoIcon /></button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1 text-center">
              {checkInRewards.map((r, i) => {
                const done = i < state.checkInDay
                const isNext = i === nextIdx && !checkedInToday
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-full text-[11px] ${
                        done ? 'bg-navy text-white' : isNext ? 'bg-navy-soft text-navy' : r > 1 ? 'bg-latte-soft text-slate-400' : 'bg-slate-100 text-slate-300'
                      }`}
                    >
                      {done ? '✓' : `+${r}`}
                    </span>
                    <span className={`text-xs ${isNext || done ? 'text-navy' : 'text-slate-300'}`}>วัน {i + 1}</span>
                  </div>
                )
              })}
            </div>
            <button
              disabled={checkedInToday}
              onClick={() => { checkIn(nextReward); notify(`เช็คอินสำเร็จ +${nextReward} คะแนน`) }}
              className="mx-auto mt-6 block rounded-full px-10 py-3 font-bold ring-2 ring-navy disabled:text-slate-400 disabled:ring-slate-200"
            >
              {checkedInToday ? 'เช็คอินวันนี้แล้ว' : `เช็คอินและรับ ${nextReward} คะแนน`}
            </button>
          </div>

          <h2 className="mx-5 mt-8 text-lg font-bold">ทำภารกิจให้สำเร็จและรับรางวัลพิเศษ</h2>
          <div className="mt-3 grid grid-cols-2 gap-4 px-5">
            {missions.map((m) => (
              <div key={m.id} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-3xl">{m.emoji}</p>
                <p className="mt-2 font-bold">{m.title}</p>
                <p className="text-sm text-slate-500">{m.desc}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'แลกรางวัล' && (
        <ul className="space-y-3 p-5">
          {redeemables.map((r) => (
            <li key={r.id} className="flex items-center justify-between rounded-2xl p-4 shadow-card ring-1 ring-slate-100">
              <div>
                <p className="font-bold">{r.name}</p>
                <p className="text-sm text-slate-500">{r.cost} คะแนน</p>
              </div>
              <button
                onClick={() => {
                  if (state.points < r.cost) return notify('คะแนนไม่พอ')
                  addPoints(-r.cost)
                  setMine((m) => [...m, r.name])
                  notify(`แลก ${r.name} สำเร็จ`)
                }}
                className="rounded-full bg-navy px-4 py-2 text-sm text-white disabled:bg-slate-300"
                disabled={state.points < r.cost}
              >
                แลก
              </button>
            </li>
          ))}
        </ul>
      )}

      {tab === 'รางวัลของฉัน' && (
        <div className="p-5">
          {mine.length === 0 ? (
            <p className="py-16 text-center text-slate-400">ยังไม่มีรางวัล</p>
          ) : (
            <ul className="space-y-3">
              {mine.map((m, i) => (
                <li key={i} className="rounded-2xl bg-navy-soft p-4 font-medium">🎟️ {m}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
