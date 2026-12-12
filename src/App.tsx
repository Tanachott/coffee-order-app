import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Menu from './pages/Menu'
import GiftCards from './pages/GiftCards'
import Rewards from './pages/Rewards'
import Account from './pages/Account'
import Cart from './pages/Cart'
import Toast from './components/Toast'

export default function App() {
  return (
    // กรอบมือถือ: บนจอใหญ่จะแสดงกว้างสุด 480px ตรงกลาง
    <div className="relative mx-auto h-full max-w-[480px] overflow-hidden bg-cream shadow-2xl">
      <main className="h-full overflow-y-auto pb-28 no-scrollbar">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/gift" element={<GiftCards />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/account" element={<Account />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
      <Toast />
    </div>
  )
}
