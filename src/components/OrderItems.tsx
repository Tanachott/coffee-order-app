import type { OrderItem } from '../lib/db'

// รายการในออเดอร์ (ใช้ทั้งหน้าลูกค้าและหน้าผู้จัดการ)
export default function OrderItems({ items, dark }: { items: OrderItem[]; dark?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((it, i) => {
        const opts = [it.sweetness, it.ice, ...it.toppings.map((t) => t.name)].filter(Boolean).join(' · ')
        return (
          <li key={i} className="flex gap-3">
            <span className={`grid h-7 min-w-7 place-items-center rounded-md px-1 text-sm font-semibold num ${dark ? 'bg-espresso text-cream' : 'border border-espresso/15'}`}>{it.qty}</span>
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-tight">{it.name}</p>
              {opts && <p className="mt-0.5 text-xs text-espresso-soft">{opts}</p>}
              {it.note && <p className="mt-0.5 text-xs font-medium text-clay-dark">“{it.note}”</p>}
            </div>
            <span className="text-sm num">฿{Number(it.unit_price) * it.qty}</span>
          </li>
        )
      })}
    </ul>
  )
}
