import { useStore } from '../store'

export default function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-50 flex justify-center px-6">
      <div className="rounded-2xl bg-sage px-5 py-3 text-sm text-white shadow-soft">{toast}</div>
    </div>
  )
}
