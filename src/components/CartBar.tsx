import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../store'

// แถบตะกร้า: อยู่เหนือแถบล่างเสมอ (หน้าเมนูเว้นที่ด้านล่างไว้ให้แล้ว)
export default function CartBar() {
  const { cartCount, cartTotal } = useStore()
  const nav = useNavigate()
  const { pathname } = useLocation()
  if (pathname !== '/menu' || cartCount === 0) return null
  return (
    <button
      onClick={() => nav('/cart')}
      className="absolute inset-x-4 bottom-[84px] z-30 flex items-center gap-3 rounded-2xl bg-espresso px-4 py-3 text-cream shadow-lift"
    >
      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-clay px-2 text-sm font-semibold text-white num">{cartCount}</span>
      <span className="flex-1 text-left text-sm">ดูตะกร้า</span>
      <span className="font-semibold num">฿{cartTotal}</span>
      <ArrowRight size={18} />
    </button>
  )
}
