import type { ReactNode } from 'react'

// หัวข้อหน้าแบบชิดซ้าย ตัวใหญ่
export default function TopBar({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="flex items-end justify-between px-6 pb-4 pt-8">
      <div>
        {subtitle && <p className="text-sm text-espresso-soft">{subtitle}</p>}
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      </div>
      {right}
    </header>
  )
}
