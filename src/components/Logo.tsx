// โลโก้ร้าน: เมล็ดกาแฟในวงกลมหมึก
export function Mark({ className = 'h-9 w-9', tone = 'ink' }: { className?: string; tone?: 'ink' | 'paper' }) {
  const bg = tone === 'ink' ? '#1f1b16' : '#f2ece2'
  const fg = tone === 'ink' ? '#f2ece2' : '#1f1b16'
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="32" fill={bg} />
      <g transform="rotate(-32 32 32)">
        <ellipse cx="32" cy="32" rx="12" ry="18" fill={fg} />
        <path d="M32 14c-6 7 6 13 0 18s6 11 0 18" fill="none" stroke={bg} strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`serif whitespace-nowrap leading-none ${className}`}>
      Mellow <i className="font-normal">Roast</i>
    </span>
  )
}
