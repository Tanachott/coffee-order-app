import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bike, Bell, ChevronRight, Store, Wallet, Sparkles, Stamp } from 'lucide-react'
import { useStore } from '../store'
import Drink from '../components/Drink'
import ProductSheet from '../components/ProductSheet'
import type { Product } from '../data'
import { SHOP_NAME } from '../data'
import { DEMO } from '../config'
import { useMenu } from '../menu'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'อรุณสวัสดิ์'
  if (h < 17) return 'บ่ายนี้รับอะไรดี'
  return 'เย็นนี้ผ่อนคลายกัน'
}

const promos = [
  { title: 'สะสม 10 แสตมป์ แลกฟรี 1 แก้ว', cta: 'ดูแต้ม', bg: 'bg-sage', text: 'text-white', to: '/rewards' },
  { title: 'เช็คอินทุกวัน วันที่ 7 รับ 10 แต้ม', cta: 'เช็คอิน', bg: 'bg-espresso', text: 'text-cream', to: '/rewards' },
]

export default function Home() {
  const { state, setMode, checkedInToday, branch } = useStore()
  const { visibleProducts, banners } = useMenu()
  const nav = useNavigate()
  const [selected, setSelected] = useState<Product | null>(null)
  const picks = visibleProducts.filter((p) => !p.soldOut && (p.category === 'signature' || p.badge)).slice(0, 8)

  const go = (mode: 'pickup' | 'delivery') => {
    setMode(mode)
    nav('/menu')
  }

  return (
    <div className="pb-4">
      {DEMO.enabled && window.self === window.top && (
        <button onClick={() => nav('/admin')} className="block w-full bg-espresso px-4 py-2 text-center text-xs text-cream">
          นี่คือเว็บตัวอย่าง · <span className="underline">ลองเข้าหน้าผู้จัดการร้าน</span>
        </button>
      )}
      {/* ส่วนหัว: โลโก้ + คำทักทาย */}
      <header className="flex items-center justify-between px-6 pt-7">
        <div className="flex items-center gap-2">
          <img src="./favicon.svg" alt="" className="h-9 w-9" />
          <span className="text-lg font-semibold">{SHOP_NAME}</span>
        </div>
        <button aria-label="การแจ้งเตือน" className="relative grid h-11 w-11 place-items-center rounded-2xl bg-white shadow-soft">
          <Bell size={20} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-clay" />
        </button>
      </header>
      <h1 className="px-6 pt-6 text-[28px] font-semibold leading-tight">
        {greeting()},<br />
        <span className="text-clay">{state.userName}</span>
      </h1>

      {/* การ์ดรวม ยอดเงิน/แต้ม/แสตมป์ ในใบเดียว */}
      <section className="mx-6 mt-5 grid grid-cols-3 divide-x divide-cream-deep rounded-blob bg-white py-4 shadow-soft">
        <Stat Icon={Wallet} label="วอลเล็ต" value={`฿${state.balance.toFixed(0)}`} onClick={() => nav('/account')} />
        <Stat Icon={Sparkles} label="แต้ม" value={`${state.points}`} onClick={() => nav('/rewards')} dot={!checkedInToday} />
        <Stat Icon={Stamp} label="แสตมป์" value={`${state.stamps}/10`} onClick={() => nav('/rewards')} />
      </section>

      {/* วิธีรับสินค้า: การ์ดแนวนอน 2 ใบ */}
      <section className="mt-6 space-y-3 px-6">
        <h2 className="font-semibold">วันนี้รับแบบไหนดี?</h2>
        <ModeCard Icon={Store} title="รับเองที่ร้าน" desc={`${branch?.name ?? ''} · พร้อมใน ~10 นาที`} tone="bg-sage-soft text-sage" onClick={() => go('pickup')} />
        <ModeCard Icon={Bike} title="ส่งถึงบ้าน" desc={branch?.delivery ? (branch.freeDeliveryMin ? `ค่าส่ง ฿${branch.deliveryFee} · ครบ ฿${branch.freeDeliveryMin} ส่งฟรี` : `ค่าส่ง ฿${branch.deliveryFee}`) : "สาขานี้ไม่มีบริการจัดส่ง"} tone="bg-clay-soft text-clay" onClick={() => go('delivery')} />
      </section>

      {/* โปรโมชัน: เลื่อนแนวนอน */}
      <section className="mt-7">
        <h2 className="px-6 font-semibold">โปรโมชัน</h2>
        <div className="mt-3 flex snap-x gap-3 overflow-x-auto px-6 pb-2 no-scrollbar">
          {[...banners.map((b) => ({ title: b.text, cta: 'ดูเมนู', bg: 'bg-clay', text: 'text-white', to: '/menu' })), ...promos].map((p) => (
            <button
              key={p.title}
              onClick={() => nav(p.to ?? '/menu')}
              className={`flex h-36 w-64 shrink-0 snap-start flex-col justify-between rounded-blob p-5 text-left ${p.bg} ${p.text}`}
            >
              <span className="text-lg font-medium leading-snug">{p.title}</span>
              <span className="flex items-center gap-1 text-sm opacity-90">{p.cta} <ChevronRight size={16} /></span>
            </button>
          ))}
        </div>
      </section>

      {/* เมนูแนะนำ */}
      <section className="mt-6">
        <div className="flex items-center justify-between px-6">
          <h2 className="font-semibold">แนะนำสำหรับคุณ</h2>
          <button onClick={() => nav('/menu')} className="text-sm text-clay">ดูทั้งหมด</button>
        </div>
        <div className="mt-3 flex gap-3 overflow-x-auto px-6 pb-2 no-scrollbar">
          {picks.map((p) => (
            <button key={p.id} onClick={() => setSelected(p)} className="w-36 shrink-0 rounded-3xl bg-white p-3 text-left shadow-soft">
              <div className="grid h-28 place-items-center rounded-2xl bg-cream-deep">
                <Drink product={p} className="h-24 w-24" />
              </div>
              <p className="mt-2 truncate text-sm font-medium">{p.name}</p>
              <p className="text-sm text-clay">฿{p.price}</p>
            </button>
          ))}
        </div>
      </section>
      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function Stat({ Icon, label, value, onClick, dot }: { Icon: typeof Wallet; label: string; value: string; onClick: () => void; dot?: boolean }) {
  return (
    <button onClick={onClick} className="relative flex flex-col items-center gap-1">
      <Icon size={20} className="text-clay" />
      <span className="text-lg font-semibold">{value}</span>
      <span className="text-xs text-espresso-soft">{label}</span>
      {dot && <span className="absolute right-6 top-0 h-2 w-2 rounded-full bg-sage" />}
    </button>
  )
}

function ModeCard({ Icon, title, desc, tone, onClick }: { Icon: typeof Store; title: string; desc: string; tone: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-left shadow-soft transition active:scale-[.98]">
      <span className={`grid h-14 w-14 place-items-center rounded-2xl ${tone}`}><Icon size={26} /></span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-espresso-soft">{desc}</span>
      </span>
      <ChevronRight className="text-espresso-soft" />
    </button>
  )
}
