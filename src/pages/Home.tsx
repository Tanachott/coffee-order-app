import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { BellIcon } from '../components/Icons'
import Cup from '../components/Cup'
import { DeliveryArt, PickupArt } from '../components/Illustrations'
import { products } from '../data'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'สวัสดีตอนเช้า'
  if (h < 17) return 'สวัสดีตอนบ่าย'
  return 'สวัสดีตอนเย็น'
}

export default function Home() {
  const { state, setMode, checkedInToday } = useStore()
  const nav = useNavigate()
  const featured = products.filter((p) => p.category === 'seasonal')

  const go = (mode: 'pickup' | 'delivery') => {
    setMode(mode)
    nav('/menu')
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-white via-white to-navy-soft pb-6">
      <header className="flex items-center justify-between px-5 pt-6">
        <h1 className="text-xl font-bold">{greeting()}, {state.userName}!</h1>
        <button aria-label="การแจ้งเตือน" className="relative">
          <BellIcon />
          <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-sky" />
        </button>
      </header>

      <section className="mt-6 grid grid-cols-3 gap-3 px-4">
        <StatCard label="ยอดเงินคงเหลือ (บาท)" value={state.balance.toFixed(2)} onClick={() => nav('/account')} icon="wallet" />
        <StatCard label="Easy Goer" value={`${state.stamps} / 10`} onClick={() => nav('/account')} icon="crown" />
        <div className="relative">
          {!checkedInToday && (
            <span className="absolute -top-4 left-0 z-10 rounded-md bg-sky px-2 py-0.5 text-[11px] text-white">เช็คอินรายวัน</span>
          )}
          <StatCard label="คะแนนสะสม" value={`${state.points} คะแนน`} onClick={() => nav('/rewards')} icon="cup" />
        </div>
      </section>

      {/* แบนเนอร์โปรโมชัน (ออกแบบใหม่ ใช้ CSS + SVG แทนภาพโฆษณา) */}
      <section className="mt-7 px-5">
        <button
          onClick={() => nav('/menu')}
          className="relative block w-full overflow-hidden rounded-3xl bg-gradient-to-b from-[#4d7fe0] via-[#79a6f0] to-[#dfeaff] px-4 pb-4 pt-6 text-left shadow-card"
        >
          <Snow />
          <p className="text-center text-4xl font-bold tracking-tight text-[#f6e7c8] drop-shadow-[0_2px_0_rgba(0,0,0,.15)]">WINTER</p>
          <p className="text-center text-xs tracking-[0.5em] text-white">— SERIES —</p>
          <div className="mt-3 grid grid-cols-3 items-end">
            {featured.map((p) => (
              <div key={p.id} className="flex flex-col items-center text-center">
                <p className="mb-1 h-8 text-[11px] font-medium leading-tight text-white">{p.name}</p>
                <Cup color={p.color} topping={p.topping} className="h-28 w-24" />
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-8 rounded-b-3xl bg-white/80" />
        </button>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-4 px-5">
        <OrderButton title="จัดส่ง" onClick={() => go('delivery')}><DeliveryArt /></OrderButton>
        <OrderButton title="รับที่ร้าน" onClick={() => go('pickup')}><PickupArt /></OrderButton>
      </section>
    </div>
  )
}

function StatCard({ label, value, onClick, icon }: { label: string; value: string; onClick: () => void; icon: 'wallet' | 'crown' | 'cup' }) {
  return (
    <button onClick={onClick} className="relative h-[84px] w-full rounded-2xl bg-white p-3 text-left shadow-card ring-1 ring-slate-100">
      <p className="truncate text-xs text-slate-500">{label}</p>
      <p className="mt-1 pr-6 text-base font-bold leading-tight">{value}</p>
      <span className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-lg bg-navy text-sm text-white">
        {icon === 'wallet' ? '฿' : icon === 'crown' ? '♛' : '★'}
      </span>
    </button>
  )
}

function OrderButton({ title, onClick, children }: { title: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center transition active:scale-95">
      <span className="text-2xl font-bold">{title}</span>
      <span className="mt-1 h-32 w-40">{children}</span>
    </button>
  )
}

function Snow() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="absolute h-1.5 w-1.5 rounded-full bg-white/70"
          style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 90}%` }}
        />
      ))}
    </div>
  )
}
