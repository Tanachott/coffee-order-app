import { useEffect, useState } from 'react'
import { Check, Minus, Plus, X } from 'lucide-react'
import { useStore, unitPrice } from '../store'
import { hasIce, hasSweetness, iceOptions, sweetnessLevels, toppingsFor, type Product } from '../data'
import Drink from './Drink'

// แผ่นเลือกรายละเอียดเมนู (เลื่อนขึ้นจากด้านล่าง)
export default function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { state, addToCart, notify } = useStore()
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
  const showSweet = hasSweetness(p)
  const showIce = hasIce(p)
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
      <button aria-label="ปิด" onClick={onClose} className="absolute inset-0 bg-espresso/50" />
      <div className="relative flex max-h-[90%] flex-col rounded-t-[32px] bg-cream">
        <div className="overflow-y-auto px-6 pb-4 pt-3 no-scrollbar">
          <div className="mx-auto h-1.5 w-12 rounded-full bg-sand" />
          <button onClick={onClose} aria-label="ปิด" className="absolute right-5 top-4 grid h-9 w-9 place-items-center rounded-xl bg-white shadow-sm">
            <X size={18} />
          </button>

          <div className="mt-4 flex items-center gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-cream-deep">
              <Drink colors={p.colors} hot={p.hot} bakery={p.category === 'bakery'} className="h-20 w-20" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">{p.name}</h2>
              <p className="text-sm text-espresso-soft">{p.desc}</p>
              <p className="mt-1 font-semibold text-clay">฿{p.price}</p>
            </div>
          </div>

          {showSweet && (
            <Group title="ระดับความหวาน">
              <div className="grid grid-cols-4 gap-2">
                {sweetnessLevels.map((s) => (
                  <Chip key={s} active={sweetness === s} onClick={() => setSweetness(s)}>{s}</Chip>
                ))}
              </div>
            </Group>
          )}

          {showIce && (
            <Group title="น้ำแข็ง">
              <div className="grid grid-cols-2 gap-2">
                {iceOptions.map((s) => (
                  <Chip key={s} active={ice === s} onClick={() => setIce(s)}>{s}</Chip>
                ))}
              </div>
            </Group>
          )}

          {tops.length > 0 && (
            <Group title="ท็อปปิ้ง" hint="เลือกได้หลายอย่าง">
              <ul className="overflow-hidden rounded-2xl bg-white">
                {tops.map((t, i) => {
                  const on = picked.includes(t.id)
                  return (
                    <li key={t.id} className={i > 0 ? 'border-t border-cream-deep' : ''}>
                      <button onClick={() => toggle(t.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                        <span className={`grid h-6 w-6 place-items-center rounded-lg border-2 ${on ? 'border-clay bg-clay text-white' : 'border-sand'}`}>
                          {on && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className="flex-1">{t.name}</span>
                        <span className="text-sm text-espresso-soft">{t.price ? `+฿${t.price}` : 'ฟรี'}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Group>
          )}

          <Group title="หมายเหตุถึงร้าน" hint="ไม่บังคับ">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={100}
              rows={2}
              placeholder="เช่น ขอหลอดแยก, ไม่ใส่ฝา"
              className="w-full resize-none rounded-2xl bg-white px-4 py-3 outline-none ring-clay/40 focus:ring-2"
            />
          </Group>
        </div>

        {/* แถบล่าง: จำนวน + ปุ่มเพิ่ม */}
        <div className="flex items-center gap-3 border-t border-cream-deep bg-cream px-6 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-4">
          <div className="flex items-center gap-2 rounded-2xl bg-cream-deep p-1">
            <button aria-label="ลดจำนวน" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-10 w-10 place-items-center rounded-xl bg-white"><Minus size={18} /></button>
            <span className="w-6 text-center font-semibold">{qty}</span>
            <button aria-label="เพิ่มจำนวน" onClick={() => setQty((q) => Math.min(20, q + 1))} className="grid h-10 w-10 place-items-center rounded-xl bg-espresso text-cream"><Plus size={18} /></button>
          </div>
          <button onClick={add} className="flex flex-1 items-center justify-between rounded-2xl bg-clay px-5 py-3.5 font-semibold text-white shadow-soft">
            <span>ใส่ตะกร้า</span>
            <span>฿{total}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2 flex items-baseline gap-2 font-semibold">
        {title} {hint && <span className="text-xs font-normal text-espresso-soft">{hint}</span>}
      </h3>
      {children}
    </section>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-2xl px-2 py-2.5 text-sm transition ${active ? 'bg-espresso font-medium text-cream' : 'bg-white text-espresso'}`}
    >
      {children}
    </button>
  )
}
