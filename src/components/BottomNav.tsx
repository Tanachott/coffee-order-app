import { NavLink } from 'react-router-dom'
import { Coffee, Gift, House, Sparkles, UserRound } from 'lucide-react'
import { useStore } from '../store'

const tabs = [
  { to: '/', label: 'หน้าแรก', Icon: House },
  { to: '/menu', label: 'เมนู', Icon: Coffee },
  { to: '/rewards', label: 'สะสมแต้ม', Icon: Sparkles },
  { to: '/gift', label: 'ของขวัญ', Icon: Gift },
  { to: '/account', label: 'ฉัน', Icon: UserRound },
]

// แถบนำทางแบบลอย (floating pill) สีเอสเปรสโซ่
export default function BottomNav() {
  const { cartCount } = useStore()
  return (
    <nav className="absolute inset-x-4 bottom-4 z-40 flex justify-between rounded-full bg-espresso p-1.5 shadow-soft">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `relative flex items-center gap-1.5 rounded-full px-3 py-2.5 text-sm transition-all ${
              isActive ? 'bg-clay text-white' : 'text-cream/60'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} strokeWidth={2} />
              {isActive && <span className="font-medium">{label}</span>}
              {to === '/menu' && cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-sage px-1 text-[11px] text-white">
                  {cartCount}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
