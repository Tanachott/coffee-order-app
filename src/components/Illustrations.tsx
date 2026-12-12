// ภาพประกอบปุ่ม "จัดส่ง" / "รับที่ร้าน" แบบเรียบง่าย (วาดใหม่ ไม่ใช้ภาพจากแอปอื่น)
export function DeliveryArt() {
  return (
    <svg viewBox="0 0 160 120" className="h-full w-full">
      <circle cx="80" cy="64" r="56" fill="#fff" />
      <rect x="22" y="58" width="40" height="28" rx="4" fill="#fff" stroke="#1f2a7a" strokeWidth="3" />
      <circle cx="42" cy="72" r="7" fill="#1f2a7a" />
      <path d="M58 92h56l10-18h-18l-6 10H62Z" fill="#eef0f8" stroke="#1f2a7a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M116 74l-6-22" stroke="#1f2a7a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="62" cy="100" r="12" fill="#fff" stroke="#1f2a7a" strokeWidth="5" />
      <circle cx="118" cy="100" r="12" fill="#fff" stroke="#1f2a7a" strokeWidth="5" />
      <circle cx="94" cy="34" r="9" fill="#1f2a7a" />
      <path d="M86 44l-8 26h22l12-10-10-14Z" fill="#1f2a7a" />
      <path d="M96 48l14 6" stroke="#1f2a7a" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function PickupArt() {
  return (
    <svg viewBox="0 0 160 120" className="h-full w-full">
      <circle cx="80" cy="64" r="56" fill="#fff" />
      <rect x="20" y="78" width="120" height="38" fill="#1f2a7a" />
      <rect x="20" y="74" width="120" height="8" fill="#dfe2ee" />
      <circle cx="54" cy="36" r="9" fill="#1b1b1b" />
      <path d="M42 50h24l4 24H38Z" fill="#5bc0eb" />
      <path d="M48 50h12v24H48Z" fill="#1f2a7a" />
      <circle cx="108" cy="34" r="9" fill="#1b1b1b" />
      <path d="M96 48h24v30H96Z" fill="#1f2a7a" />
      <rect x="76" y="56" width="14" height="18" rx="2" fill="#fff" stroke="#1f2a7a" strokeWidth="2" />
      <path d="M66 60h12M96 60H88" stroke="#e8b08a" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function MascotCup() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="50" r="50" fill="#e4e7f5" />
      <path d="M24 38h52l-5 50H29Z" fill="#1f2a7a" />
      <rect x="20" y="28" width="60" height="14" rx="6" fill="#fff" />
      <circle cx="40" cy="58" r="5" fill="#fff" /><circle cx="41" cy="57" r="3" fill="#111" />
      <circle cx="60" cy="58" r="5" fill="#fff" /><circle cx="61" cy="57" r="3" fill="#111" />
      <path d="M44 67q6 5 12 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="66" r="3" fill="#f39fb0" /><circle cx="66" cy="66" r="3" fill="#f39fb0" />
    </svg>
  )
}
