// รูปแก้วเครื่องดื่มแบบ SVG (placeholder แทนรูปสินค้าจริง)
type Props = { color: string; topping?: string; hot?: boolean; className?: string; label?: boolean }

export default function Cup({ color, topping, hot, className = 'h-28 w-28', label = true }: Props) {
  if (hot) {
    return (
      <svg viewBox="0 0 100 120" className={className}>
        <ellipse cx="50" cy="20" rx="34" ry="9" fill="#7a4a2a" />
        <ellipse cx="50" cy="19" rx="28" ry="6" fill="#c89b6d" />
        <path d="M40 18c4-4 8 2 10-2s6 2 10-1" stroke="#f4e6d2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M16 20h68l-8 92H24L16 20Z" fill="#1f2a7a" />
        <path d="M16 20h68l-1 10H17Z" fill="#141c5c" />
        {label && <BeanMark x={50} y={66} />}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 100 120" className={className}>
      <path d="M20 22h60l-7 90H27L20 22Z" fill={color} />
      {topping && <path d="M20 22h60l-1.6 20H21.6Z" fill={topping} />}
      <path d="M20 22h60l-7 90H27L20 22Z" fill="url(#ice)" opacity=".35" />
      <path d="M17 18h66v6H17z" fill="#ffffffcc" stroke="#d9dbe6" />
      <defs>
        <linearGradient id="ice" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".3" stopColor="#fff" stopOpacity="0" />
          <stop offset=".8" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
      </defs>
      {label && <BeanMark x={50} y={68} light />}
    </svg>
  )
}

function BeanMark({ x, y, light }: { x: number; y: number; light?: boolean }) {
  const c = light ? '#ffffffd9' : '#fff'
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="9" ry="13" fill={c} transform="rotate(25)" />
      <path d="M-3 -10c5 5 1 14 6 20" stroke={light ? '#00000033' : '#1f2a7a'} strokeWidth="2" fill="none" />
      <text y="26" textAnchor="middle" fontSize="8" fontWeight="700" fill={c} fontFamily="sans-serif">BLUEBEAN</text>
    </g>
  )
}
