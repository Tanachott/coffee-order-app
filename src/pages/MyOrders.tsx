import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../store'
import TopBar from '../components/TopBar'

export default function MyOrders() {
  const { state } = useStore()
  const nav = useNavigate()
  return (
    <div>
      <div className="px-6 pt-6">
        <button onClick={() => nav(-1)} aria-label="กลับ" className="grid h-10 w-10 place-items-center rounded-2xl bg-white shadow-soft"><ArrowLeft size={20} /></button>
      </div>
      <TopBar title="ออเดอร์ของฉัน" />
      {state.myOrders.length === 0 ? (
        <p className="p-10 text-center text-espresso-soft">ยังไม่มีออเดอร์</p>
      ) : (
        <ul className="mx-6 overflow-hidden rounded-3xl bg-white shadow-soft">
          {state.myOrders.map((o, i) => (
            <li key={o.id} className={i > 0 ? 'border-t border-cream-deep' : ''}>
              <button onClick={() => nav(`/order/${o.id}`)} className="flex w-full items-center gap-3 px-4 py-4 text-left">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-clay-soft font-semibold text-clay">#{o.no}</span>
                <span className="flex-1">
                  <span className="block font-medium">฿{o.total}</span>
                  <span className="block text-xs text-espresso-soft">{new Date(o.createdAt).toLocaleString('th-TH')}</span>
                </span>
                <ChevronRight size={18} className="text-espresso-soft" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
