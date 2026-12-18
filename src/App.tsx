import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Rewards from './pages/Rewards'
import Account from './pages/Account'
import Cart from './pages/Cart'
import OrderStatus from './pages/OrderStatus'
import MyOrders from './pages/MyOrders'
import Toast from './components/Toast'
import CartBar from './components/CartBar'
import AdminApp from './admin/AdminApp'
import Showcase from './pages/Showcase'

export default function App() {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  // เปลี่ยนหน้า → กลับไปบนสุด
  useEffect(() => { main.current?.scrollTo({ top: 0 }) }, [pathname])
  // หน้าผู้จัดการ: จอกว้าง ไม่มีแถบเมนูลูกค้า
  if (pathname.startsWith('/admin')) return <AdminApp />
  if (pathname === '/showcase') return <div className="h-full overflow-y-auto"><Showcase /></div>

  return (
    // กรอบมือถือ: บนจอใหญ่จะแสดงกว้างสุด 480px ตรงกลาง
    <div className="paper relative mx-auto h-full max-w-[480px] overflow-hidden shadow-lift">
      <main ref={main} className="h-full overflow-y-auto pb-24 no-scrollbar">
        <div key={pathname} className="animate-page-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/account" element={<Account />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/order/:id" element={<OrderStatus />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </main>
      <CartBar />
      <BottomNav />
      <Toast />
    </div>
  )
}
