// ไอคอนเส้น (stroke) ใช้ currentColor — ปรับสีด้วย className text-*
type P = { className?: string }
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const BellIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
)
export const SearchIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.4}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
)
export const StoreIcon = ({ className = 'h-6 w-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 9h16l-1.5-4h-13L4 9Zm0 0v10h16V9M9 19v-5h6v5" /></svg>
)
export const MegaphoneIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 10v4h3l6 4V6L7 10H4Z" /><path d="M17 9a4 4 0 0 1 0 6M19 6l1.5-1M19 18l1.5 1M20 12h2" /></svg>
)
export const ChevronRight = ({ className = 'h-6 w-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.6}><path d="m9 5 7 7-7 7" /></svg>
)
export const ChevronLeft = ({ className = 'h-6 w-6' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.6}><path d="m15 5-7 7 7 7" /></svg>
)
export const GearIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.5 7.5 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.5 7.5 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.5 7.5 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.5 7.5 0 0 0 1.7-1l2.5 1 2-3.5L19.4 13ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" transform="translate(-1 0)" /></svg>
)
export const PencilIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M4 17.3V20h2.7l8-8-2.7-2.7-8 8Zm12.7-7.4a.7.7 0 0 0 0-1l-1.6-1.6a.7.7 0 0 0-1 0l-1.3 1.3 2.6 2.6 1.3-1.3Z" /></svg>
)
export const PlusIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>
)
export const MinusIcon = ({ className = 'h-5 w-5' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}><path d="M5 12h14" /></svg>
)
export const InfoIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.4}><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.01" strokeWidth={2} /></svg>
)
// ไอคอนสำหรับแท็บล่าง
export const HomeTabIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4.5" ry="7" fill="#fff" transform="rotate(30 12 12)" /><path d="M10 6.5c2.8 2.8 1.2 8.2 4 11" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
)
export const CupTabIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M6 6h12l-1.4 15H7.4L6 6Z" /><rect x="5" y="3.5" width="14" height="3" rx="1" /></svg>
)
export const GiftCardTabIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M5 12h6M5 15h4" stroke="#fff" strokeWidth="1.5" /><path d="m17 9.5.8 1.6 1.7.2-1.3 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.3-1.2 1.7-.2.8-1.6Z" fill="#fff" /></svg>
)
export const TicketTabIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M3 7a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7Z" /><circle cx="12" cy="12" r="3" fill="#fff" /></svg>
)
export const UserTabIcon = ({ className = 'h-7 w-7' }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor"><circle cx="12" cy="8" r="4.5" /><path d="M3.5 21a8.5 8.5 0 0 1 17 0H3.5Z" /></svg>
)
// ไอคอนรายการในหน้าบัญชี
const L = (d: string) => ({ className = 'h-8 w-8' }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.3}><path d={d} /></svg>
)
export const ReceiptIcon = L('M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Zm3 5h6M9 11h6M9 14h4')
export const StarCoinIcon = L('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4.5 1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4L12 7.5Z')
export const VoucherIcon = L('M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Zm8 2-2 3h4l-2 3')
export const GiftIcon = L('M4 10h16v3H4v-3Zm1 3h14v8H5v-8Zm7-3v11M12 10c-2-4-6-4-5-1 0 1 2 1 5 1Zm0 0c2-4 6-4 5-1 0 1-2 1-5 1Z')
export const ChatIcon = L('M3 5h12v8H8l-3 3v-3H3V5Zm6 10v1h7l3 3v-3h2V8h-4')
export const SparkIcon = L('M8 3l1.2 2.6L12 6l-2 2 .5 2.8L8 9.5 5.5 10.8 6 8 4 6l2.8-.4L8 3Zm8 3 .8 1.7 1.8.3-1.3 1.3.3 1.8-1.6-.8-1.6.8.3-1.8L13.4 8l1.8-.3L16 6ZM8 14l4 7m0-5 3 4')
export const CogIcon = L('M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM19.4 13l1.6 1.3-1.6 2.8-2-.6a6 6 0 0 1-1.7 1l-.4 2H10.7l-.4-2a6 6 0 0 1-1.7-1l-2 .6L5 14.3 6.6 13a6 6 0 0 1 0-2L5 9.7l1.6-2.8 2 .6a6 6 0 0 1 1.7-1l.4-2h3.6l.4 2a6 6 0 0 1 1.7 1l2-.6L21 9.7 19.4 11a6 6 0 0 1 0 2Z')
export const HandshakeIcon = L('M2 11l4-4 3 1 3-2 4 1 4 4-5 5-2-1-2 2-3-2-2 1-4-5Zm10-5 2 3M6 15l2-2m1 4 2-2m1 3 2-2')
export const BulbIcon = L('M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v1h6v-1c0-.4.1-.8.5-1.1A6 6 0 0 0 12 3Z')
