import { useStore } from '../store'
import PageHeader from '../components/PageHeader'

const cards = [
  { id: 'g1', title: 'Thank You', amount: 200, bg: 'from-navy to-[#3b63c9]' },
  { id: 'g2', title: 'Happy Birthday', amount: 300, bg: 'from-[#e98b8b] to-[#f6c3a8]' },
  { id: 'g3', title: 'Merry & Bright', amount: 500, bg: 'from-[#2f7a5b] to-[#8fc9a8]' },
]

export default function GiftCards() {
  const { notify } = useStore()
  return (
    <div className="min-h-full bg-white pb-8">
      <PageHeader title="บัตรของขวัญ" />
      <p className="px-5 pt-4 text-slate-500">ส่งกาแฟเป็นของขวัญให้คนพิเศษ</p>
      <ul className="space-y-4 p-5">
        {cards.map((c) => (
          <li key={c.id}>
            <button
              onClick={() => notify(`เลือกบัตร ${c.title} ฿${c.amount} (ตัวอย่าง)`)}
              className={`flex h-40 w-full flex-col justify-between rounded-2xl bg-gradient-to-br ${c.bg} p-5 text-left text-white shadow-card`}
            >
              <span className="text-sm opacity-80">Bluebean Gift Card</span>
              <span className="text-2xl font-bold">{c.title}</span>
              <span className="self-end text-lg">฿ {c.amount}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
