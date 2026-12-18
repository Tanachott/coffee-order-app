import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStore } from '../store'
import TopBar from '../components/TopBar'

export default function MyOrders() {
  const { state } = useStore()
  const nav = useNavigate()
  return (
    <div className="pb-6">
      <TopBar back title="ออเดอร์ของฉัน" subtitle={`${state.myOrders.length} ออเดอร์`} />
      {state.myOrders.length === 0 ? (
        <p className="p-10 text-center text-espresso-soft">ยังไม่มีออเดอร์</p>
      ) : (
        <ul className="mx-6 border-t border-espresso">
          {state.myOrders.map((o) => (
            <li key={o.id} className="border-b border-espresso/10">
              <button onClick={() => nav(`/order/${o.id}`)} className="flex w-full items-center gap-4 py-4 text-left">
                <span className="serif w-14 text-xl num">#{o.no}</span>
                <span className="flex-1">
                  <span className="block font-medium num">฿{o.total}</span>
                  <span className="block text-xs text-espresso-soft">{new Date(o.createdAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                </span>
                <ArrowRight size={18} className="text-espresso-soft" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
