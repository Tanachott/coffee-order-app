import type { ReactNode } from 'react'

export default function PageHeader({ title, right, left }: { title: string; right?: ReactNode; left?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-center bg-page">
      {left && <div className="absolute left-4">{left}</div>}
      <h1 className="text-lg font-bold">{title}</h1>
      {right && <div className="absolute right-4">{right}</div>}
    </header>
  )
}
