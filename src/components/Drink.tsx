import { useId } from 'react'
import type { Product } from '../data'

// ภาพประกอบเมนูแบบ "มองจากด้านบน" สไตล์เดียวกันทั้งร้าน
// มีรูปจริง (image_url) ใช้รูปจริง / ไม่มีก็วาดจากสีที่ตั้งไว้: แก้วเย็นใส่น้ำแข็ง, แก้วร้อนลายลาเต้อาร์ต, ขนมบนจาน
type Props = { product: Pick<Product, 'colors' | 'hot' | 'category' | 'imageUrl'> & { name?: string }; className?: string }

const INK = '#1f1b16'
const CARD = '#fbf8f2'

// สีอ่อน (นม/ฟอง) ไหม → ใช้ตัดสินว่าจะวาดลาเต้อาร์ตหรือเครมา
function isLight(hex: string) {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 170
}

export default function Drink({ product, className = 'h-20 w-20' }: Props) {
  const uid = useId().replace(/:/g, '')
  if (product.imageUrl) return <img src={product.imageUrl} alt="" className={`${className} rounded-full object-cover`} />
  const [bottom, top] = product.colors
  if (product.category === 'bakery') return <Pastry id={uid} color={bottom} croissant={/croissant|ครัวซอง/i.test(product.name ?? '')} className={className} />
  if (product.hot) return <HotCup id={uid} crema={bottom} milk={top} className={className} />
  return <IcedCup id={uid} base={bottom} layer={top} className={className} />
}

function IcedCup({ id, base, layer, className }: { id: string; base: string; layer: string; className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <clipPath id={`l${id}`}><circle cx="50" cy="50" r="35" /></clipPath>
        <radialGradient id={`g${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="53" cy="55" r="41" fill={INK} opacity=".07" />
      <circle cx="50" cy="50" r="41" fill="#f7f2ea" stroke={INK} strokeOpacity=".12" />
      <g clipPath={`url(#l${id})`}>
        <rect width="100" height="100" fill={base} />
        {/* ชั้นที่สอง (นม/ชีสโฟม/ผลไม้) ไหลวน */}
        <path d="M10 30c14-10 30-6 40 4s28 14 42 2v-30H10Z" fill={layer} opacity=".92" />
        <circle cx="30" cy="62" r="9" fill={layer} opacity=".35" />
        {/* น้ำแข็ง */}
        <rect x="27" y="40" width="17" height="17" rx="4" transform="rotate(-14 35 48)" fill="#fff" fillOpacity=".38" stroke="#fff" strokeOpacity=".65" />
        <rect x="50" y="52" width="16" height="16" rx="4" transform="rotate(18 58 60)" fill="#fff" fillOpacity=".3" stroke="#fff" strokeOpacity=".6" />
        <rect x="56" y="30" width="14" height="14" rx="4" transform="rotate(32 63 37)" fill="#fff" fillOpacity=".28" stroke="#fff" strokeOpacity=".55" />
        <rect width="100" height="100" fill={`url(#g${id})`} />
      </g>
      {/* หลอด */}
      <circle cx="66" cy="66" r="5.5" fill={INK} />
      <circle cx="66" cy="66" r="2.6" fill="#3a332b" />
    </svg>
  )
}

function HotCup({ id, crema, milk, className }: { id: string; crema: string; milk: string; className: string }) {
  const art = isLight(milk) && milk.toLowerCase() !== crema.toLowerCase()
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <clipPath id={`c${id}`}><circle cx="47" cy="50" r="24" /></clipPath>
      </defs>
      <circle cx="52" cy="55" r="43" fill={INK} opacity=".07" />
      {/* จานรอง */}
      <circle cx="50" cy="50" r="43" fill={CARD} stroke={INK} strokeOpacity=".12" />
      <circle cx="50" cy="50" r="36" fill="none" stroke={INK} strokeOpacity=".06" />
      {/* หูแก้ว */}
      <rect x="70" y="44" width="16" height="12" rx="6" fill="#fff" stroke={INK} strokeOpacity=".14" />
      {/* แก้ว */}
      <circle cx="47" cy="50" r="30" fill="#fff" stroke={INK} strokeOpacity=".14" />
      <g clipPath={`url(#c${id})`}>
        <circle cx="47" cy="50" r="24" fill={art ? crema : milk} />
        {art ? (
          // ลาเต้อาร์ตรูปทิวลิป
          <g fill={milk}>
            <ellipse cx="47" cy="62" rx="11" ry="5.5" />
            <ellipse cx="47" cy="54" rx="10" ry="5" />
            <path d="M47 50c-2-5-11-7-11 0 0 4 6 7 11 9 5-2 11-5 11-9 0-7-9-5-11 0Z" />
            <path d="M47 37v31" stroke={crema} strokeWidth="1.2" />
          </g>
        ) : (
          // อเมริกาโน่: เครมาวน
          <g fill="none" stroke="#c58e5c" strokeOpacity=".55">
            <circle cx="47" cy="50" r="21" strokeWidth="3" />
            <path d="M36 46c6-6 16-6 22 2" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  )
}

function Pastry({ id, color, croissant, className }: { id: string; color: string; croissant: boolean; className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset="1" stopColor={INK} stopOpacity=".12" />
        </linearGradient>
      </defs>
      <circle cx="53" cy="55" r="43" fill={INK} opacity=".07" />
      <circle cx="50" cy="50" r="43" fill={CARD} stroke={INK} strokeOpacity=".12" />
      <circle cx="50" cy="50" r="34" fill="none" stroke={INK} strokeOpacity=".06" />
      {croissant ? (
        <g stroke={INK} strokeOpacity=".22" strokeWidth="1.2">
          <path d="M18 58c2-8 8-10 12-8l-2 14c-5 0-9-2-10-6Z" fill={color} />
          <path d="M82 58c-2-8-8-10-12-8l2 14c5 0 9-2 10-6Z" fill={color} />
          <path d="M28 50c3-9 9-12 14-11l-1 22c-6 1-11 0-14-3Z" fill={color} />
          <path d="M72 50c-3-9-9-12-14-11l1 22c6 1 11 0 14-3Z" fill={color} />
          <path d="M41 38c3-3 15-3 18 0l1 24c-6 2-14 2-20 0Z" fill={color} />
          <path d="M18 58c2-8 8-10 12-8l-2 14c-5 0-9-2-10-6ZM28 50c3-9 9-12 14-11l-1 22c-6 1-11 0-14-3ZM41 38c3-3 15-3 18 0l1 24c-6 2-14 2-20 0ZM72 50c-3-9-9-12-14-11l1 22c6 1 11 0 14-3ZM82 58c-2-8-8-10-12-8l2 14c5 0 9-2 10-6Z" fill={`url(#p${id})`} stroke="none" />
        </g>
      ) : (
        <g>
          {/* ขนมปังกล้วยหอมเป็นชิ้น */}
          <rect x="24" y="30" width="44" height="34" rx="7" transform="rotate(-8 46 47)" fill="#5e3b22" />
          <rect x="27" y="33" width="38" height="28" rx="5" transform="rotate(-8 46 47)" fill={color} />
          <g fill="#4a2c18" opacity=".55">
            <circle cx="38" cy="44" r="1.6" /><circle cx="50" cy="40" r="1.3" /><circle cx="55" cy="52" r="1.7" /><circle cx="43" cy="54" r="1.2" />
          </g>
          <rect x="27" y="33" width="38" height="28" rx="5" transform="rotate(-8 46 47)" fill={`url(#p${id})`} />
          <rect x="56" y="58" width="20" height="16" rx="4" transform="rotate(14 66 66)" fill="#f3e7cf" stroke={INK} strokeOpacity=".12" />
        </g>
      )}
    </svg>
  )
}
