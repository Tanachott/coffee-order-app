import { NavLink } from 'react-router-dom'
import { CupTabIcon, GiftCardTabIcon, HomeTabIcon, TicketTabIcon, UserTabIcon } from './Icons'
import { useStore } from '../store'

const tabs = [
  { to: '/', label: 'หน้าแรก', Icon: HomeTabIcon },
  { to: '/menu', label: 'เมนู', Icon: CupTabIcon },
  { to: '/gift', label: 'บัตรของขวัญ', Icon: GiftCardTabIcon },
  { to: '/rewards', label: 'รางวัล', Icon: TicketTabIcon },
  { to: '/account', label: 'บัญชี', Icon: UserTabIcon },
]

export default function BottomNav() {
  const { cartCount } = useStore()
  return (
    <nav className="grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 py-2 text-xs ${isActive ? 'font-bold text-navy' : 'text-slate-300'}`
          }
        >
          <Icon />
          {to === '/menu' && cartCount > 0 && (
            <span className="absolute left-1/2 top-1 ml-2 grid h-5 min-w-5 place-items-center rounded-full bg-latte px-1 text-[11px] font-medium text-white">
              {cartCount}
            </span>
          )}
          <span className={label.length > 6 ? 'text-[11px]' : ''}>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
