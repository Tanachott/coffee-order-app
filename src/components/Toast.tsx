import { useStore } from '../store'

export default function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-6">
      <div className="rounded-full bg-navy px-5 py-2.5 text-sm text-white shadow-lg">{toast}</div>
    </div>
  )
}
