import type { InputHTMLAttributes, ReactNode } from 'react'

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label} {hint && <span className="font-normal text-espresso-soft">{hint}</span>}</span>
      {children}
    </label>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const width = /(^|\s)w-/.test(props.className ?? '') ? '' : 'w-full'
  return <input {...props} className={`h-10 ${width} rounded-xl border border-sand bg-white px-3 outline-none focus:border-clay ${props.className ?? ''}`} />
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="inline-flex items-center gap-2 text-sm" aria-pressed={on}>
      <span className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-sage' : 'bg-sand'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  )
}

export function Btn({ children, tone = 'dark', ...rest }: { tone?: 'dark' | 'clay' | 'ghost' | 'danger' } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const tones = {
    dark: 'bg-espresso text-cream',
    clay: 'bg-clay text-white',
    ghost: 'bg-white ring-1 ring-sand',
    danger: 'bg-white text-red-700 ring-1 ring-red-200',
  }
  return <button {...rest} className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-50 ${tones[tone]} ${rest.className ?? ''}`}>{children}</button>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white p-4 shadow-soft ${className}`}>{children}</div>
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/50 sm:items-center" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-cream p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="text-2xl leading-none" aria-label="ปิด">×</button>
        </div>
        {children}
      </div>
    </div>
  )
}
