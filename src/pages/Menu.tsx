import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { useStore } from '../store'
import { useMenu } from '../menu'
import Drink from '../components/Drink'
import ProductSheet from '../components/ProductSheet'
import { beanFor, type Product } from '../data'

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

  // ทั้งหมด → แบ่งเป็นหมวดแบบเมนูร้าน
  const groups = useMemo(() => {
    const cs = cat === 'all' ? categories : categories.filter((c) => c.id === cat)
    return cs.map((c) => ({ c, items: list.filter((p) => p.category === c.id) })).filter((g) => g.items.length)
  }, [cat, categories, list])

  const open = (p: Product) => (p.soldOut ? notify(`${p.name} หมดชั่วคราว`) : setSelected(p))

  return (
    <div>
      <div className="sticky top-0 z-20 border-b border-espresso/10 bg-cream/95 px-6 pt-6 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="serif text-[34px] font-semibold leading-none tracking-tight">เมนู</h1>
          <button onClick={() => nav('/cart')} aria-label="ตะกร้า" className="relative grid h-11 w-11 place-items-center rounded-full border border-espresso/15">
            <ShoppingBag size={19} strokeWidth={1.7} />
            {cartCount > 0 && <span key={cartCount} className="absolute -right-1 -top-1 grid h-5 min-w-5 animate-bump place-items-center rounded-full bg-clay px-1 text-[11px] text-paper num">{cartCount}</span>}
          </button>
        </div>

        {/* รับเอง/จัดส่ง + สาขา */}
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <div className="flex rounded-full border border-espresso/15 p-0.5">
            {(['pickup', 'delivery'] as const).map((m) => (
              <button key={m} disabled={!!branch && !branch[m]} onClick={() => setMode(m)}
                className={`rounded-full px-3.5 py-1.5 transition disabled:opacity-35 ${state.mode === m ? 'bg-espresso text-cream' : 'text-espresso-soft'}`}>
                {m === 'pickup' ? 'รับที่ร้าน' : 'จัดส่ง'}
              </button>
            ))}
          </div>
          <button onClick={() => setPickStore((s) => !s)} className="flex min-w-0 items-center gap-1 text-espresso">
            <span className="truncate">{branch?.name ?? 'เลือกสาขา'}{branch && !branch.isOpen && ' · ปิด'}</span>
            <ChevronDown size={16} className={`shrink-0 transition ${pickStore ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {pickStore && (
          <ul className="mt-3 overflow-hidden rounded-2xl border border-espresso/10 bg-white">
            {branches.map((b, i) => (
              <li key={b.id} className={i ? 'border-t border-espresso/10' : ''}>
                <button disabled={!b.isOpen}
                  onClick={() => { setBranch(b.id); if (!b[state.mode]) setMode(b.pickup ? 'pickup' : 'delivery'); setPickStore(false) }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm disabled:opacity-40">
                  <span>
                    <span className="block font-medium">{b.name}</span>
                    <span className="block text-xs text-espresso-soft">{b.isOpen ? b.hours : 'ปิดรับออเดอร์'}{!b.delivery && ' · ไม่มีจัดส่ง'}</span>
                  </span>
                  {b.id === branch?.id && <span className="h-2 w-2 rounded-full bg-clay" />}
                </button>
              </li>
            ))}
          </ul>
        )}

        <label className="mt-4 flex items-center gap-2 border-b border-espresso/15 pb-2">
          <Search size={17} strokeWidth={1.7} className="text-espresso-soft" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาเครื่องดื่ม" className="flex-1 bg-transparent outline-none placeholder:text-espresso-soft/70" />
          {query && <button onClick={() => setQuery('')} aria-label="ล้าง"><X size={16} /></button>}
        </label>

        {/* หมวด: แท็บตัวหนังสือ ขีดเส้นใต้ */}
        <div className="-mx-6 mt-1 flex gap-5 overflow-x-auto px-6 no-scrollbar">
          {[{ id: 'all', name: 'ทั้งหมด' }, ...categories].map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)}
              className={`shrink-0 border-b-2 py-3 text-sm transition ${cat === c.id ? 'border-espresso font-medium text-espresso' : 'border-transparent text-espresso-soft'}`}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {banners[0] && cat === 'all' && !query && (
        <p className="mx-6 mt-5 flex items-center justify-between rounded-xl bg-clay-soft px-4 py-2.5 text-sm">
          <span>ลด {banners[0].percent}% ทั้งตะกร้า</span>
          <span className="font-semibold tracking-wide text-clay-dark">{banners[0].code}</span>
        </p>
      )}
      {loading && <p className="py-16 text-center text-espresso-soft">กำลังโหลดเมนู...</p>}
      {error && <p className="mx-6 mt-5 rounded-xl bg-clay-soft p-4 text-sm text-clay-dark">โหลดเมนูไม่สำเร็จ: {error}</p>}
      {!loading && list.length === 0 && <p className="py-16 text-center text-espresso-soft">ไม่พบเมนูที่ค้นหา</p>}

      <div className={`px-6 ${cartCount > 0 ? 'pb-20' : ''}`}>
        {groups.map(({ c, items }) => (
          <section key={c.id} className="mt-8">
            <div className="flex items-baseline justify-between border-b border-espresso pb-2">
              <h2 className="serif text-[22px] font-semibold">{c.name}</h2>
              <span className="text-xs text-espresso-soft num">{items.length} รายการ</span>
            </div>
            <ul>
              {items.map((p, i) => (
                <li key={p.id} onClick={() => open(p)} style={{ animationDelay: `${Math.min(i, 6) * 45}ms` }}
                  className={`flex animate-rise cursor-pointer items-center gap-4 border-b border-espresso/10 py-4 ${p.soldOut ? '[&>*]:opacity-45' : ''}`}>
                  <span className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-2xl bg-cream-deep">
                    <Drink product={p} className={`h-16 w-16 ${p.soldOut ? 'grayscale' : ''}`} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2">
                      <span className="truncate font-medium">{p.name}</span>
                      {p.soldOut
                        ? <span className="shrink-0 text-xs font-medium text-espresso-soft">หมด</span>
                        : p.badge && <span className="shrink-0 text-[11px] font-medium text-clay">{p.badge}</span>}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[13px] text-espresso-soft">{p.desc}</p>
                    <p className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-[15px] num">฿{p.price}</span>
                      {beanFor(p) && <span className="truncate text-xs text-clay-dark">{beanFor(p)!.notes.slice(0, 2).join(' · ')}</span>}
                    </p>
                  </div>
                  <button aria-label={`เลือก ${p.name}`} disabled={p.soldOut} onClick={(e) => { e.stopPropagation(); setSelected(p) }}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-espresso/20 transition active:scale-90 active:bg-espresso active:text-cream disabled:opacity-30">
                    <Plus size={17} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
