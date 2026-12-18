import { NavLink } from 'react-router-dom'
import { Coffee, House, Stamp, UserRound } from 'lucide-react'

const tabs = [
  { to: '/', label: 'หน้าแรก', Icon: House },
  { to: '/menu', label: 'เมนู', Icon: Coffee },
  { to: '/rewards', label: 'สะสมแต้ม', Icon: Stamp },
  { to: '/account', label: 'ฉัน', Icon: UserRound },
]

// แถบล่างแบบเรียบ ชิดขอบ มีเส้นบางด้านบน
export default function BottomNav() {
  return (
    <nav className="absolute inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-espresso/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `flex flex-col items-center gap-1 pb-2.5 pt-3 text-[11px] transition ${isActive ? 'text-espresso' : 'text-espresso-soft/70'}`}
        >
          {({ isActive }) => (
            <>
              <Icon size={21} strokeWidth={isActive ? 2 : 1.6} />
              <span className={isActive ? 'font-medium' : ''}>{label}</span>
              <span className={`h-1 w-1 rounded-full ${isActive ? 'bg-clay' : 'bg-transparent'}`} />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
