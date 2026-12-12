import { useLocation, useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useStore } from '../store'

// ปุ่มตะกร้าลอย: อยู่เหนือแถบเมนูล่างเสมอ ไม่ทับรายการสินค้า (หน้าเมนูเว้นที่ด้านล่างไว้ให้)
export default function CartBar() {
  const { cartCount, cartTotal } = useStore()
  const nav = useNavigate()
  const { pathname } = useLocation()
  if (pathname !== '/menu' || cartCount === 0) return null
  return (
    <button
      onClick={() => nav('/cart')}
      className="absolute inset-x-4 bottom-[88px] z-30 flex items-center gap-3 rounded-2xl bg-clay px-5 py-3 text-white shadow-soft"
    >
      <ShoppingBag size={20} />
      <span className="flex-1 text-left">ดูตะกร้า · {cartCount} ชิ้น</span>
      <span className="font-semibold">฿{cartTotal}</span>
    </button>
  )
}
