import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin, Plus, Search, ShoppingBag, Tag, X } from 'lucide-react'
import { useStore } from '../store'
import { useMenu } from '../menu'
import Drink from '../components/Drink'
import ProductSheet from '../components/ProductSheet'
import type { Product } from '../data'

export default function Menu() {
  const { state, setMode, setBranch, branch, cartCount, notify } = useStore()
  const { categories, visibleProducts: products, banners, branches, loading, error } = useMenu()
  const nav = useNavigate()
  const [cat, setCat] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [pickStore, setPickStore] = useState(false)
  const [selected, setSelected] = useState<Product | null>(null)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => (cat === 'all' || p.category === cat) && (!q || p.name.toLowerCase().includes(q)))
  }, [cat, query, products])

  return (
    <div>
      <div className="sticky top-0 z-20 bg-cream/95 px-6 pb-3 pt-7 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold tracking-tight">เมนู</h1>
          <button onClick={() => nav('/cart')} aria-label="ตะกร้า" className="relative grid h-11 w-11 place-items-center rounded-2xl bg-espresso text-cream">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px]">{cartCount}</span>}
          </button>
        </div>

        {/* สลับรับเอง/จัดส่ง + สาขา */}
        <div className="mt-4 flex items-center gap-2">
          <div className="flex rounded-2xl bg-cream-deep p-1 text-sm">
            {(['pickup', 'delivery'] as const).map((m) => (
              <button key={m} disabled={!!branch && !branch[m]} onClick={() => setMode(m)} className={`rounded-xl px-3 py-1.5 disabled:opacity-40 ${state.mode === m ? 'bg-white font-medium shadow-sm' : 'text-espresso-soft'}`}>
                {m === 'pickup' ? 'รับเอง' : 'จัดส่ง'}
              </button>
            ))}
          </div>
          <button onClick={() => setPickStore((s) => !s)} className="flex min-w-0 items-center gap-1 text-sm text-espresso-soft">
            <MapPin size={16} className="shrink-0 text-clay" />
            <span className="truncate">{branch?.name ?? 'เลือกสาขา'}{branch && !branch.isOpen && ' (ปิดอยู่)'}</span>
          </button>
        </div>
        {pickStore && (
          <div className="mt-2 flex flex-wrap gap-2">
            {branches.map((b) => (
              <button key={b.id} disabled={!b.isOpen}
                onClick={() => { setBranch(b.id); if (!b[state.mode]) setMode(b.pickup ? 'pickup' : 'delivery'); setPickStore(false) }}
                className={`rounded-xl px-3 py-1.5 text-left text-sm disabled:opacity-50 ${b.id === branch?.id ? 'bg-espresso text-cream' : 'bg-white'}`}>
                <span className="block">{b.name} {!b.isOpen && '· ปิด'}</span>
                <span className="block text-[11px] opacity-70">{b.hours}{!b.delivery && ' · ไม่มีจัดส่ง'}</span>
              </button>
            ))}
          </div>
        )}

        <label className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm">
          <Search size={18} className="text-espresso-soft" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาเครื่องดื่ม..." className="flex-1 bg-transparent outline-none" />
          {query && <button onClick={() => setQuery('')}><X size={16} /></button>}
        </label>

        {/* หมวดหมู่เป็นชิปแนวนอน */}
        <div className="-mx-6 mt-3 flex gap-2 overflow-x-auto px-6 no-scrollbar">
          {[{ id: 'all', name: 'ทั้งหมด', emoji: '🍽️' }, ...categories].map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${cat === c.id ? 'border-clay bg-clay text-white' : 'border-sand bg-white'}`}>
              {c.emoji} {c.name}
            </button>
          ))}
        </div>
      </div>

      {banners[0] && (
        <div className="mx-6 mt-2 flex items-center gap-2 rounded-2xl border border-dashed border-clay/50 bg-clay-soft/60 px-4 py-3 text-sm">
          <Tag size={16} className="shrink-0 text-clay" /> {banners[0].text}
        </div>
      )}
      {loading && <p className="py-12 text-center text-espresso-soft">กำลังโหลดเมนู...</p>}
      {error && <p className="mx-6 mt-4 rounded-2xl bg-clay-soft p-4 text-sm text-clay-dark">โหลดเมนูไม่สำเร็จ: {error}</p>}

      {/* รายการสินค้าแบบแถวแนวนอน */}
      <ul className={`mt-4 space-y-3 px-6 ${cartCount > 0 ? 'pb-20' : ''}`}>
        {!loading && list.length === 0 && <p className="py-12 text-center text-espresso-soft">ไม่พบเมนูที่ค้นหา</p>}
        {list.map((p) => (
          <li key={p.id} onClick={() => (p.soldOut ? notify(`${p.name} หมดชั่วคราว`) : setSelected(p))} className={`flex cursor-pointer items-center gap-4 rounded-3xl bg-white p-3 shadow-soft transition active:scale-[.98] ${p.soldOut ? 'opacity-50 grayscale' : ''}`}>
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-cream-deep">
              <Drink product={p} className="h-16 w-16" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-medium">
                <span className="truncate">{p.name}</span>
                {p.soldOut ? <span className="shrink-0 rounded-md bg-espresso px-1.5 text-[11px] text-cream">หมด</span> : p.badge && <span className="shrink-0 rounded-md bg-sage-soft px-1.5 text-[11px] text-sage">{p.badge}</span>}
              </p>
              <p className="truncate text-xs text-espresso-soft">{p.desc}</p>
              <p className="mt-1 font-semibold text-clay">฿{p.price}</p>
            </div>
            <button aria-label={`เลือก ${p.name}`} disabled={p.soldOut} onClick={(e) => { e.stopPropagation(); setSelected(p) }}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-espresso text-cream transition active:scale-90 disabled:bg-sand">
              <Plus size={20} />
            </button>
          </li>
        ))}
      </ul>

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
