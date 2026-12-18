import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Bike, Store } from 'lucide-react'
import { useStore } from '../store'
import Drink from '../components/Drink'
import ProductSheet from '../components/ProductSheet'
import { Mark, Wordmark } from '../components/Logo'
import { beanFor, seasonalPick, seasonNow, type Product } from '../data'
import { CountUp } from '../lib/useCountUp'
import { DEMO } from '../config'
import { useMenu } from '../menu'

function greeting() {
  const h = new Date().getHours()
  if (h < 11) return 'อรุณสวัสดิ์'
  if (h < 17) return 'บ่ายนี้รับอะไรดี'
  return 'เย็นนี้พักสักแก้ว'
}

export default function Home() {
  const { state, setMode, branch } = useStore()
  const { visibleProducts, banners } = useMenu()
  const nav = useNavigate()
  const [selected, setSelected] = useState<Product | null>(null)
  const available = visibleProducts.filter((p) => !p.soldOut)
  const hero = seasonalPick(available)
  const season = seasonNow()
  const heroBean = hero ? beanFor(hero) : null
  const picks = available.filter((p) => p.id !== hero?.id && (p.category === 'signature' || p.badge)).concat(available.filter((p) => p.category === 'coffee')).filter((p, i, a) => a.indexOf(p) === i).slice(0, 8)
  const name = state.userName === 'คุณลูกค้า' ? '' : state.userName
  const left = 10 - state.stamps

  const go = (mode: 'pickup' | 'delivery') => { setMode(mode); nav('/menu') }

  return (
    <div className="pb-6">
      {DEMO.enabled && window.self === window.top && (
        <button onClick={() => nav('/admin')} className="flex w-full items-center justify-center gap-1 bg-roast px-4 py-2 text-xs text-paper/80">
          เว็บตัวอย่าง · <span className="text-paper underline underline-offset-2">ลองเข้าหลังร้าน</span> <ArrowUpRight size={12} />
        </button>
      )}

      {/* ภาพหลักเต็มจอ: เมนูประจำฤดู */}
      <section className="relative overflow-hidden bg-roast pb-8 text-paper">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[46%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-paper/[.06]" />
          <div className="absolute left-1/2 top-[46%] h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-paper/[.08]" />
          <div className="absolute left-1/2 top-[46%] h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay/20 blur-3xl" />
        </div>
        <header className="relative flex items-center justify-between px-6 pt-6">
          <div className="flex items-center gap-2.5">
            <Mark tone="paper" className="h-8 w-8" />
            <Wordmark className="text-[20px]" />
          </div>
          <button onClick={() => nav('/rewards')} className="press rounded-full border border-paper/20 px-3 py-1.5 text-xs num">
            <CountUp value={state.points} /> แต้ม
          </button>
        </header>
        <p className="relative mt-6 px-6 text-sm text-paper/65">
          {greeting()}{name ? `, ${name}` : ''}
        </p>

        {hero && (
          <button onClick={() => setSelected(hero)} className="relative block w-full text-left">
            <div className="grid place-items-center pt-2">
              <Drink product={hero} className="h-[260px] w-[260px] animate-float drop-shadow-[0_30px_40px_rgba(0,0,0,.45)]" />
            </div>
            <div className="px-6">
              <p className="text-xs text-clay-dark dark:text-clay">
                <span className="text-paper/55">ประจำ{season.name} · </span>{season.line}
              </p>
              <h1 className="serif mt-2 text-[40px] leading-[1.02] tracking-tight">{hero.name}</h1>
              <p className="mt-2 max-w-[85%] text-sm leading-relaxed text-paper/70">{hero.desc}</p>
              {heroBean && (
                <p className="mt-3 flex flex-wrap gap-1.5">
                  {heroBean.notes.map((n) => <span key={n} className="rounded-full border border-paper/20 px-2.5 py-0.5 text-[11px] text-paper/80">{n}</span>)}
                </p>
              )}
              <div className="mt-6 flex items-center justify-between">
                <span className="serif text-3xl num">฿{hero.price}</span>
                <span className="press flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-medium text-roast">สั่งแก้วนี้ <ArrowRight size={16} /></span>
              </div>
            </div>
          </button>
        )}
      </section>

      <p className="eyebrow px-6 pt-6">{branch?.name ?? 'Mellow Roast'} · {branch?.isOpen ? `เปิด ${branch.hours}` : 'ปิดรับออเดอร์'}</p>

      {/* วิธีรับ */}
      <section className="mx-6 mt-3 grid animate-rise grid-cols-2 overflow-hidden rounded-3xl border border-espresso/10 bg-white">
        <ModeCell Icon={Store} title="รับที่ร้าน" sub="พร้อมใน ~10 นาที" onClick={() => go('pickup')} />
        <ModeCell
          Icon={Bike}
          title="จัดส่ง"
          sub={branch?.delivery ? (branch.freeDeliveryMin ? `ครบ ฿${branch.freeDeliveryMin} ส่งฟรี` : `ค่าส่ง ฿${branch.deliveryFee}`) : 'สาขานี้ไม่มีจัดส่ง'}
          onClick={() => go('delivery')}
          border
        />
      </section>

      {/* คูปอง */}
      {banners[0] && (
        <button onClick={() => nav('/menu')} className="relative mx-6 mt-4 flex w-[calc(100%-48px)] items-stretch overflow-hidden rounded-2xl bg-clay-soft text-left">
          <span className="flex flex-col justify-center border-r-2 border-dashed border-clay/30 px-5 py-4">
            <span className="serif text-3xl font-semibold leading-none text-clay-dark num">{banners[0].percent}%</span>
            <span className="mt-1 text-[11px] uppercase tracking-caps text-clay-dark/70">off</span>
          </span>
          <span className="flex flex-1 flex-col justify-center px-4">
            <span className="text-sm font-medium">ลดทั้งตะกร้า</span>
            <span className="mt-0.5 text-xs text-espresso-soft">ใส่โค้ด <b className="font-semibold tracking-wide text-espresso">{banners[0].code}</b> ตอนชำระเงิน</span>
          </span>
          <span className="absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-cream" />
          <span className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-cream" />
        </button>
      )}

      {/* แนะนำ */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between px-6">
          <h2 className="serif text-2xl font-semibold">แนะนำวันนี้</h2>
          <button onClick={() => nav('/menu')} className="flex items-center gap-1 text-sm text-espresso-soft">ดูเมนูทั้งหมด <ArrowRight size={14} /></button>
        </div>
        <div className="mt-4 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 no-scrollbar">
          {picks.map((p) => (
            <button key={p.id} onClick={() => setSelected(p)} className="press w-[148px] shrink-0 snap-start text-left">
              <span className="grid aspect-square place-items-center rounded-2xl bg-cream-deep">
                <Drink product={p} className="h-[104px] w-[104px]" />
              </span>
              <span className="mt-2.5 block truncate text-[15px] font-medium leading-tight">{p.name}</span>
              <span className="mt-0.5 block text-sm text-espresso-soft num">฿{p.price}</span>
            </button>
          ))}
        </div>
      </section>

      {/* บัตรสะสม */}
      <button onClick={() => nav('/rewards')} className="mx-6 mt-10 block w-[calc(100%-48px)] rounded-3xl border border-espresso/10 bg-white p-5 text-left">
        <div className="flex items-baseline justify-between">
          <p className="serif text-xl font-semibold">Mellow Card</p>
          <p className="text-xs text-espresso-soft num">{state.stamps}/10</p>
        </div>
        <div className="mt-4 flex gap-1.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i < state.stamps ? 'bg-clay' : 'bg-espresso/10'}`} />
          ))}
        </div>
        <p className="mt-3 text-sm text-espresso-soft">{left > 0 ? `อีก ${left} แก้ว รับฟรี 1 แก้ว` : 'ครบแล้ว! แลกแก้วฟรีได้เลย'}</p>
      </button>

      <p className="eyebrow mt-10 text-center">คั่วเองทุกสัปดาห์ · กรุงเทพฯ</p>
      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function ModeCell({ Icon, title, sub, onClick, border }: { Icon: typeof Store; title: string; sub: string; onClick: () => void; border?: boolean }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-start gap-3 p-4 text-left transition active:bg-cream ${border ? 'border-l border-espresso/10' : ''}`}>
      <Icon size={22} strokeWidth={1.6} />
      <span>
        <span className="block font-medium">{title}</span>
        <span className="block text-xs text-espresso-soft">{sub}</span>
      </span>
    </button>
  )
}
