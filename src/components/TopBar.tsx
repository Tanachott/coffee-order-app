import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

// หัวข้อหน้า: บรรทัดเล็กด้านบน + ชื่อหน้าตัวเซอริฟใหญ่
export default function TopBar({ title, subtitle, right, back }: { title: string; subtitle?: string; right?: ReactNode; back?: boolean | string }) {
  const nav = useNavigate()
  return (
    <header className="px-6 pb-5 pt-6">
      {back && (
        <button onClick={() => (typeof back === 'string' ? nav(back) : nav(-1))} aria-label="กลับ" className="-ml-2 mb-3 grid h-10 w-10 place-items-center rounded-full text-espresso hover:bg-espresso/5">
          <ArrowLeft size={22} strokeWidth={1.8} />
        </button>
      )}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {subtitle && <p className="eyebrow mb-1.5">{subtitle}</p>}
          <h1 className="serif text-[34px] font-semibold leading-[1.1] tracking-tight">{title}</h1>
        </div>
        {right}
      </div>
    </header>
  )
}
