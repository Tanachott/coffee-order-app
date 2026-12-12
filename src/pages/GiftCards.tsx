import { useStore } from '../store'
import TopBar from '../components/TopBar'

const cards = [
  { id: 'g1', title: 'ขอบคุณนะ', amount: 200, bg: 'bg-clay', emoji: '🧡' },
  { id: 'g2', title: 'สุขสันต์วันเกิด', amount: 300, bg: 'bg-sage', emoji: '🎂' },
  { id: 'g3', title: 'สู้ๆ นะ', amount: 500, bg: 'bg-espresso', emoji: '☕' },
]

export default function GiftCards() {
  const { notify } = useStore()
  return (
    <div>
      <TopBar title="ของขวัญ" subtitle="ส่งกาแฟแทนคำขอบคุณ" />
      <ul className="space-y-4 px-6">
        {cards.map((c, i) => (
          <li key={c.id}>
            <button
              onClick={() => notify(`เลือกบัตร "${c.title}" ฿${c.amount} (ตัวอย่าง)`)}
              className={`relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-blob ${c.bg} p-6 text-left text-cream shadow-soft`}
              style={{ transform: `rotate(${(i - 1) * 1.2}deg)` }}
            >
              <span className="absolute -right-6 -top-6 text-[110px] opacity-20">{c.emoji}</span>
              <span className="text-sm opacity-80">Mellow Gift</span>
              <span className="text-2xl font-semibold">{c.title}</span>
              <span className="self-start rounded-xl bg-white/20 px-3 py-1">฿{c.amount}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
