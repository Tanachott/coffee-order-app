import { useStore } from '../store'

export default function Toast() {
  const { toast } = useStore()
  if (!toast) return null
  return (
    <div className="pointer-events-none absolute inset-x-0 top-4 z-[60] flex justify-center px-6">
      <div key={toast} className="animate-toast-in rounded-full bg-roast px-5 py-2.5 text-sm text-paper shadow-lift">{toast}</div>
    </div>
  )
}
