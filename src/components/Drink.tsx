import type { Product } from '../data'

// รูปสินค้า: ถ้ามีรูปจริง (image_url) ใช้รูปนั้น, ไม่มีก็วาดแก้ว SVG จากสีที่ตั้งไว้
type Props = { product: Pick<Product, 'colors' | 'hot' | 'category' | 'imageUrl'>; className?: string }

export default function Drink({ product, className = 'h-20 w-20' }: Props) {
  if (product.imageUrl) return <img src={product.imageUrl} alt="" className={`${className} rounded-2xl object-cover`} />
  const hot = product.hot
  const bakery = product.category === 'bakery'
  const [bottom, top] = product.colors
  const clipId = 'c' + (bottom + top).replace(/#/g, '')
  if (bakery) {
    return (
      <svg viewBox="0 0 80 80" className={className}>
        <ellipse cx="40" cy="62" rx="28" ry="5" fill="#00000014" />
        <path d="M12 50c4-18 20-26 28-26s24 8 28 26c-10 6-46 6-56 0Z" fill={bottom} />
        <path d="M24 34c4 6 4 12 2 18M40 28v24M56 34c-4 6-4 12-2 18" stroke="#00000022" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    )
  }
  if (hot) {
    return (
      <svg viewBox="0 0 80 80" className={className}>
        <ellipse cx="38" cy="68" rx="26" ry="5" fill="#00000014" />
        <path d="M58 34h4a8 8 0 0 1 0 16h-4" stroke="#fff" strokeWidth="5" fill="none" />
        <path d="M14 28h46v22a18 18 0 0 1-18 18h-10a18 18 0 0 1-18-18V28Z" fill="#fff" />
        <ellipse cx="37" cy="30" rx="21" ry="5" fill={bottom} />
        <path d="M31 30c3-3 6 1 9-1" stroke={top} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M30 10c-3 3 3 6 0 10M42 8c-3 3 3 6 0 10" stroke="#ffffffaa" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 80 80" className={className}>
      <ellipse cx="40" cy="72" rx="20" ry="4" fill="#00000014" />
      <path d="M48 4 42 22" stroke="#3b2a22" strokeWidth="3" strokeLinecap="round" />
      <rect x="20" y="18" width="40" height="54" rx="14" fill="#ffffff80" />
      <clipPath id={clipId}>
        <rect x="22" y="22" width="36" height="48" rx="12" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect x="22" y="22" width="36" height="48" fill={bottom} />
        <path d="M22 22h36v18c-8 4-14-4-22 0s-10 2-14 0V22Z" fill={top} />
        <rect x="28" y="44" width="8" height="8" rx="2" fill="#ffffff55" />
        <rect x="40" y="52" width="8" height="8" rx="2" fill="#ffffff44" />
      </g>
    </svg>
  )
}
