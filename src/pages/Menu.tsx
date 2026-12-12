import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { categories, products, promo, stores } from '../data'
import { MegaphoneIcon, SearchIcon, StoreIcon } from '../components/Icons'
import Cup from '../components/Cup'

export default function Menu() {
  const { state, setMode, setStore, addToCart, notify, cartCount, cartTotal } = useStore()
  const nav = useNavigate()
  const [active, setActive] = useState(categories[0].id)
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [pickStore, setPickStore] = useState(false)
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})
  const listRef = useRef<HTMLDivElement>(null)

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase()
    return categories
      .map((c) => ({ ...c, items: products.filter((p) => p.category === c.id && (!q || p.name.toLowerCase().includes(q))) }))
      .filter((c) => c.items.length > 0)
  }, [query])

  // ไฮไลต์หมวดในแถบซ้ายตามส่วนที่เลื่อนถึง
  useEffect(() => {
    const root = listRef.current
    if (!root) return
    const onScroll = () => {
      const top = root.getBoundingClientRect().top
      let current = grouped[0]?.id
      for (const c of grouped) {
        const el = sectionRefs.current[c.id]
        if (el && el.getBoundingClientRect().top - top < 80) current = c.id
      }
      if (current) setActive(current)
    }
    root.addEventListener('scroll', onScroll)
    return () => root.removeEventListener('scroll', onScroll)
  }, [grouped])

  const jump = (id: string) => {
    setActive(id)
    const el = sectionRefs.current[id]
    const root = listRef.current
    if (el && root) root.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' })
  }

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-4 bg-page px-5 pb-4 pt-5">
        <div className="flex items-center justify-between gap-3">
          {searching ? (
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเมนู"
              className="h-12 flex-1 rounded-full bg-white px-5 outline-none ring-2 ring-navy/20 focus:ring-navy"
            />
          ) : (
            <div className="flex rounded-full bg-white p-0.5">
              {(['pickup', 'delivery'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`rounded-full px-5 py-2.5 font-bold transition ${state.mode === m ? 'bg-navy text-white' : 'text-slate-400'}`}
                >
                  {m === 'pickup' ? 'รับสินค้า' : 'การจัดส่ง'}
                </button>
              ))}
            </div>
          )}
          <button
            aria-label="ค้นหา"
            onClick={() => { setSearching((s) => !s); setQuery('') }}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy-soft text-navy"
          >
            {searching ? '✕' : <SearchIcon />}
          </button>
        </div>

        <button onClick={() => setPickStore((s) => !s)} className="flex items-center gap-3 font-bold">
          <StoreIcon className="h-6 w-6 text-slate-400" />
          {state.mode === 'pickup' ? state.store : 'ส่งถึงที่อยู่ของฉัน'}
          <span className="text-xs text-slate-400">▼</span>
        </button>
        {pickStore && (
          <div className="flex flex-wrap gap-2">
            {stores.map((s) => (
              <button
                key={s}
                onClick={() => { setStore(s); setMode('pickup'); setPickStore(false) }}
                className={`rounded-full px-3 py-1 text-sm ${s === state.store ? 'bg-navy text-white' : 'bg-white'}`}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 rounded-2xl bg-navy-soft px-5 py-4">
          <MegaphoneIcon className="h-7 w-7 shrink-0 text-slate-500" />
          <p className="text-sm">{promo.text}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="w-24 shrink-0 overflow-y-auto border-r-4 border-page no-scrollbar">
          {grouped.map((c) => (
            <button
              key={c.id}
              onClick={() => jump(c.id)}
              className={`flex w-full flex-col items-center gap-1 border-l-4 px-1 py-4 text-center text-[11px] leading-tight ${
                active === c.id ? 'border-navy font-bold text-navy' : 'border-transparent text-slate-600'
              }`}
            >
              <span className={`grid h-12 w-12 place-items-center rounded-full text-2xl ${active === c.id ? 'ring-2 ring-navy' : ''}`}>{c.icon}</span>
              {c.name}
            </button>
          ))}
        </aside>

        <div ref={listRef} className="relative flex-1 overflow-y-auto pb-24 no-scrollbar">
          {grouped.length === 0 && <p className="p-8 text-center text-slate-400">ไม่พบเมนูที่ค้นหา</p>}
          {grouped.map((c, i) => (
            <section key={c.id} ref={(el) => { sectionRefs.current[c.id] = el }} className="pt-6">
              <h2 className="mx-4 border-l-4 border-navy pl-3 text-lg font-bold">{c.name}</h2>
              <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-6 px-2">
                {c.items.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => { addToCart(p.id); notify(`เพิ่ม ${p.name} ลงตะกร้าแล้ว`) }}
                    className="flex flex-col items-center text-center transition active:scale-95"
                  >
                    <span className="grid h-32 w-32 place-items-center rounded-full bg-slate-100">
                      <Cup color={p.color} topping={p.topping} className="h-28 w-24" />
                    </span>
                    {p.tag && <span className="mt-2 text-xs tracking-wide text-latte">{p.tag}</span>}
                    <span className="mt-1 text-sm font-medium leading-snug text-slate-700">{p.name}</span>
                    <span className="mt-1 text-slate-800">฿ {p.price.toFixed(2)}</span>
                  </button>
                ))}
              </div>
              {i === 0 && !query && (
                <div className="mt-6 flex h-20 items-center justify-between bg-gradient-to-r from-[#3b63c9] to-[#7aa5f2] px-4">
                  <span className="text-2xl font-bold text-[#f6e7c8]">WINTER<span className="ml-2 text-xs tracking-[0.4em] text-white">SERIES</span></span>
                  <span className="text-3xl">❄️☕</span>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>

      {cartCount > 0 && (
        <button
          onClick={() => nav('/cart')}
          className="absolute inset-x-4 bottom-3 z-30 flex items-center justify-between rounded-full bg-navy px-5 py-3 text-white shadow-lg"
        >
          <span>ตะกร้า · {cartCount} รายการ</span>
          <span className="font-bold">฿ {cartTotal.toFixed(2)}</span>
        </button>
      )}
    </div>
  )
}
