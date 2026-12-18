import { useEffect, useState } from 'react'
import { Check, Minus, Plus, X } from 'lucide-react'
import { useStore } from '../store'
import { useMenu } from '../menu'
import { iceOptions, sweetnessLevels, type Product } from '../data'
import Drink from './Drink'

// แผ่นเลือกรายละเอียดเมนู (เลื่อนขึ้นจากด้านล่าง)
export default function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { state, addToCart, notify } = useStore()
  const { toppingsFor, unitPrice } = useMenu()
  const [sweetness, setSweetness] = useState<string>('หวานปกติ')
  const [ice, setIce] = useState<string>('น้ำแข็งปกติ')
  const [picked, setPicked] = useState<string[]>([])
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  // เปิดเมนูใหม่ → ตั้งค่าเริ่มต้นจากที่เลือกล่าสุด
  useEffect(() => {
    if (!product) return
    setSweetness(state.lastChoice.sweetness ?? 'หวานปกติ')
    setIce(state.lastChoice.ice ?? 'น้ำแข็งปกติ')
    setPicked([])
    setQty(1)
    setNote('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id])

  if (!product) return null
  const p = product
  const showSweet = p.hasSweetness
  const showIce = p.hasIce && !p.hot
  const tops = toppingsFor(p)
  const total = unitPrice(p.id, picked) * qty

  const toggle = (id: string) => setPicked((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))

  const add = () => {
    addToCart(p.id, qty, {
      sweetness: showSweet ? sweetness : undefined,
      ice: showIce ? ice : undefined,
      toppings: picked,
      note,
    })
    notify(`เพิ่ม ${p.name} ×${qty} แล้ว`)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-[480px] flex-col justify-end">
      <button aria-label="ปิด" onClick={onClose} className="absolute inset-0 bg-espresso/55 backdrop-blur-[2px]" />
      <div className="paper relative flex max-h-[92%] flex-col overflow-hidden rounded-t-3xl">
        <div className="overflow-y-auto pb-4 no-scrollbar">
          {/* ภาพใหญ่ */}
          <div className="relative grid h-60 place-items-center bg-cream-deep">
            <Drink product={p} className="h-48 w-48" />
            <button onClick={onClose} aria-label="ปิด" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-cream/90">
              <X size={18} />
            </button>
            {p.badge && <span className="absolute left-5 top-5 text-xs font-medium text-clay-dark">{p.badge}</span>}
          </div>

          <div className="px-6">
            <div className="flex items-start justify-between gap-4 pt-5">
              <div>
                <h2 className="serif text-[28px] font-semibold leading-tight">{p.name}</h2>
                <p className="mt-1 text-sm text-espresso-soft">{p.desc}</p>
              </div>
              <p className="serif mt-1 shrink-0 text-2xl num">฿{p.price}</p>
            </div>

            {showSweet && (
              <Group title="ความหวาน">
                <div className="grid grid-cols-4 gap-1.5">
                  {sweetnessLevels.map((s) => (
                    <Chip key={s} active={sweetness === s} onClick={() => setSweetness(s)}>{s}</Chip>
                  ))}
                </div>
              </Group>
            )}

            {showIce && (
              <Group title="น้ำแข็ง">
                <div className="grid grid-cols-2 gap-1.5">
                  {iceOptions.map((s) => (
                    <Chip key={s} active={ice === s} onClick={() => setIce(s)}>{s}</Chip>
                  ))}
                </div>
              </Group>
            )}

            {tops.length > 0 && (
              <Group title="เพิ่มท็อปปิ้ง" hint="เลือกได้หลายอย่าง">
                <ul className="border-t border-espresso/10">
                  {tops.map((t) => {
                    const on = picked.includes(t.id)
                    return (
                      <li key={t.id} className="border-b border-espresso/10">
                        <button onClick={() => toggle(t.id)} className="flex w-full items-center gap-3 py-3 text-left">
                          <span className={`grid h-5 w-5 place-items-center rounded-[5px] border transition ${on ? 'border-espresso bg-espresso text-cream' : 'border-espresso/30'}`}>
                            {on && <Check size={13} strokeWidth={3} />}
                          </span>
                          <span className="flex-1">{t.name}</span>
                          <span className="text-sm text-espresso-soft num">{t.price ? `+฿${t.price}` : 'ฟรี'}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </Group>
            )}

            <Group title="ฝากบอกร้าน" hint="ไม่บังคับ">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={100}
                rows={2}
                placeholder="เช่น ขอหลอดแยก, ไม่ใส่ฝา"
                className="w-full resize-none rounded-xl border border-espresso/15 bg-white px-4 py-3 outline-none placeholder:text-espresso-soft/60 focus:border-espresso/40"
              />
            </Group>
          </div>
        </div>

        {/* แถบล่าง: จำนวน + ปุ่มเพิ่ม */}
        <div className="flex items-center gap-3 border-t border-espresso/10 bg-cream px-6 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3.5">
          <div className="flex items-center rounded-full border border-espresso/20">
            <button aria-label="ลดจำนวน" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center"><Minus size={17} /></button>
            <span className="w-5 text-center font-medium num">{qty}</span>
            <button aria-label="เพิ่มจำนวน" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-11 w-11 place-items-center"><Plus size={17} /></button>
          </div>
          <button onClick={add} className="flex h-12 flex-1 items-center justify-between rounded-full bg-espresso px-6 font-medium text-cream">
            <span>ใส่ตะกร้า</span>
            <span className="num">฿{total}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h3 className="mb-3 flex items-baseline justify-between">
        <span className="eyebrow text-espresso">{title}</span>
        {hint && <span className="text-xs text-espresso-soft">{hint}</span>}
      </h3>
      {children}
    </section>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-2 py-2.5 text-[13px] transition ${active ? 'border-espresso bg-espresso text-cream' : 'border-espresso/15 bg-white text-espresso'}`}
    >
      {children}
    </button>
  )
}
