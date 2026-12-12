import { useMenu } from '../menu'

// เลือกท็อปปิ้งหลายอย่าง (ใช้ในหน้าหมวดและหน้าเมนู)
export default function ToppingPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { toppings } = useMenu()
  return (
    <div className="flex flex-wrap gap-2">
      {toppings.map((t) => {
        const on = value.includes(t.id)
        return (
          <button key={t.id} type="button" onClick={() => onChange(on ? value.filter((x) => x !== t.id) : [...value, t.id])}
            className={`rounded-xl px-3 py-1.5 text-sm ${on ? 'bg-espresso text-cream' : 'bg-white ring-1 ring-sand'} ${t.active ? '' : 'line-through opacity-60'}`}>
            {t.name} {t.price > 0 && <span className="opacity-70">+{t.price}</span>}
          </button>
        )
      })}
    </div>
  )
}
