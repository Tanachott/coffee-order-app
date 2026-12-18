// ค่าคงที่ของร้าน + เมนูสำรอง (ใช้เมื่อยังไม่ได้เชื่อมฐานข้อมูล Supabase)
export const SHOP_NAME = 'Mellow Roast'

export type Category = { id: string; name: string; emoji: string; sortOrder: number; defaultToppings: string[] }
export type Topping = { id: string; name: string; price: number; active: boolean; sortOrder: number }
export type Product = {
  id: string
  name: string
  desc: string
  price: number
  category: string
  colors: [string, string] // สีรูปแก้ว (ใช้เมื่อไม่มีรูปจริง)
  imageUrl?: string | null
  hot: boolean
  badge?: string | null
  toppings?: string[] | null // null = ใช้ท็อปปิ้งตั้งต้นของหมวด
  hasSweetness: boolean
  hasIce: boolean
  soldOut: boolean
  active: boolean
  sortOrder: number
}
export type Banner = { code: string; text: string; percent: number }

export const sweetnessLevels = ['ไม่หวาน', 'หวานน้อย', 'หวานปกติ', 'หวานมาก'] as const
export const iceOptions = ['น้ำแข็งปกติ', 'น้ำแข็งน้อย', 'แยกน้ำแข็ง', 'ไม่ใส่น้ำแข็ง'] as const
export type Branch = {
  id: string; name: string; address: string; hours: string; isOpen: boolean
  pickup: boolean; delivery: boolean; deliveryFee: number; freeDeliveryMin: number; sortOrder: number
}
export type PaymentMethod = 'cash' | 'transfer' | 'promptpay'
export const paymentLabel: Record<PaymentMethod, string> = { promptpay: 'QR พร้อมเพย์', transfer: 'โอนเอง', cash: 'เงินสด' }
export const paymentHint: Record<PaymentMethod, string> = {
  promptpay: 'สแกน QR ยอดตรงตามออเดอร์ แล้วแนบสลิป ระบบตรวจให้อัตโนมัติ',
  transfer: 'โอนตอนรับสินค้า แสดงสลิปให้พนักงาน',
  cash: 'จ่ายที่ร้าน หรือกับพนักงานส่ง',
}
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'rejected'
export const paymentStatusLabel: Record<PaymentStatus, string> = {
  unpaid: 'ยังไม่ชำระ', pending: 'รอตรวจสลิป', paid: 'ชำระแล้ว', rejected: 'สลิปไม่ผ่าน',
}
export type ShopSettings = { shopName: string; promptpayId: string; promptpayName: string }
export const localSettings: ShopSettings = { shopName: 'Mellow Roast', promptpayId: '0000000000', promptpayName: 'ร้านเดโม (ห้ามโอนจริง)' }

export const localBranches: Branch[] = [
  { id: 'siam', name: 'สาขาสยาม', address: 'ชั้น 1 อาคารตัวอย่าง ถ.พระราม 1', hours: '07:00-20:00', isOpen: true, pickup: true, delivery: true, deliveryFee: 30, freeDeliveryMin: 150, sortOrder: 1 },
  { id: 'asok', name: 'สาขาอโศก', address: 'ใกล้ BTS อโศก ทางออก 3', hours: '07:00-18:00', isOpen: true, pickup: true, delivery: true, deliveryFee: 35, freeDeliveryMin: 200, sortOrder: 2 },
  { id: 'ari', name: 'สาขาอารีย์', address: 'ซ.อารีย์ 1', hours: '08:00-17:00', isOpen: true, pickup: true, delivery: false, deliveryFee: 0, freeDeliveryMin: 0, sortOrder: 3 },
  { id: 'bangna', name: 'สาขาบางนา', address: 'ถ.บางนา-ตราด กม.3', hours: '08:00-19:00', isOpen: false, pickup: true, delivery: true, deliveryFee: 40, freeDeliveryMin: 250, sortOrder: 4 },
]

// ค่าส่งตามสาขา (ส่งฟรีเมื่อยอดหลังส่วนลดถึงขั้นต่ำ)
export const deliveryFeeFor = (b: Branch | undefined, mode: 'pickup' | 'delivery', amount: number) =>
  !b || mode !== 'delivery' ? 0 : b.freeDeliveryMin > 0 && amount >= b.freeDeliveryMin ? 0 : b.deliveryFee
export const checkInRewards = [1, 1, 2, 1, 1, 2, 10] // คะแนนเช็คอิน 7 วัน

// ---------- เมนูสำรอง (เหมือน supabase/seed.sql) ----------
const t = (id: string, name: string, price: number, sortOrder: number): Topping => ({ id, name, price, active: true, sortOrder })
export const localToppings: Topping[] = [
  t('shot', 'เพิ่มช็อตกาแฟ', 15, 1), t('oat', 'เปลี่ยนเป็นนมโอ๊ต', 15, 2), t('vanilla', 'ไซรัปวานิลลา', 10, 3),
  t('caramel', 'ซอสคาราเมล', 10, 4), t('whip', 'วิปครีม', 10, 5), t('cheese', 'ชีสโฟม', 20, 6),
  t('pearl', 'ไข่มุกบราวน์ชูการ์', 10, 7), t('jelly', 'เยลลี่บุก', 10, 8), t('mint', 'ใบมิ้นต์สด', 5, 9),
  t('warm', 'อุ่นร้อน', 0, 10), t('butter', 'เนยสดเพิ่ม', 10, 11), t('honey', 'ราดน้ำผึ้ง', 10, 12),
]

export const localCategories: Category[] = [
  { id: 'signature', name: 'ซิกเนเจอร์', emoji: '✨', sortOrder: 1, defaultToppings: ['shot', 'oat', 'cheese', 'whip'] },
  { id: 'coffee', name: 'กาแฟ', emoji: '☕', sortOrder: 2, defaultToppings: ['shot', 'oat', 'vanilla', 'caramel'] },
  { id: 'noncoffee', name: 'ไม่ใช่กาแฟ', emoji: '🥛', sortOrder: 3, defaultToppings: ['whip', 'cheese', 'pearl', 'oat'] },
  { id: 'tea', name: 'ชา', emoji: '🍵', sortOrder: 4, defaultToppings: ['pearl', 'cheese', 'whip', 'jelly'] },
  { id: 'fruity', name: 'ผลไม้', emoji: '🍑', sortOrder: 5, defaultToppings: ['jelly', 'mint'] },
  { id: 'bakery', name: 'เบเกอรี่', emoji: '🥐', sortOrder: 6, defaultToppings: ['warm', 'butter', 'honey'] },
]

let n = 0
const p = (
  id: string, name: string, desc: string, price: number, category: string, colors: [string, string],
  extra: Partial<Product> = {},
): Product => ({
  id, name, desc, price, category, colors, hot: false, hasSweetness: category !== 'bakery', hasIce: category !== 'bakery',
  soldOut: false, active: true, sortOrder: ++n, ...extra,
})

export const localProducts: Product[] = [
  p('p1', 'Mellow Dirty', 'ช็อตเอสเปรสโซ่บนนมสดเย็นจัด', 79, 'signature', ['#f1e6d4', '#4a2c1d'], { badge: 'ขายดี' }),
  p('p2', 'Honey Oat Latte', 'นมโอ๊ต น้ำผึ้งดอกไม้', 85, 'signature', ['#d8b58c', '#efe0c8']),
  p('p3', 'Peach Cold Brew', 'โคลด์บรูว์ ชาพีช สดชื่น', 89, 'signature', ['#7a4527', '#f2a27c'], { badge: 'ใหม่', toppings: ['jelly', 'mint', 'shot'] }),
  p('p4', 'Americano', 'เมล็ดคั่วกลาง หอมถั่วและคาราเมล', 55, 'coffee', ['#2e1c14', '#2e1c14']),
  p('p5', 'Latte', 'นมสดเนียนนุ่ม', 65, 'coffee', ['#c9a27d', '#eadbc6'], { hot: true, hasIce: false }),
  p('p6', 'Cappuccino', 'ฟองนมหนานุ่ม', 65, 'coffee', ['#a77a56', '#f5ece0'], { hot: true, hasIce: false }),
  p('p7', 'Coconut Espresso', 'น้ำมะพร้าวกับเอสเปรสโซ่', 75, 'coffee', ['#f3efe3', '#5a3726'], { toppings: ['shot', 'jelly'] }),
  p('p8', 'Cocoa Cloud', 'โกโก้เข้มข้น ท็อปครีมชีส', 75, 'noncoffee', ['#5c3a2a', '#f7efe6']),
  p('p9', 'Strawberry Milk', 'ซอสสตรอว์เบอร์รีทำเอง', 69, 'noncoffee', ['#f3b5b5', '#fbeaea']),
  p('p10', 'Matcha Latte', 'มัทฉะเกรดพิธีชง', 79, 'tea', ['#f0ecd9', '#8fae6a']),
  p('p11', 'Thai Tea', 'ชาไทยหอมเข้ม หวานน้อยได้', 59, 'tea', ['#e18a43', '#f5d9b8']),
  p('p12', 'Yuzu Soda', 'ส้มยูซุ โซดา ใบมิ้นต์', 69, 'fruity', ['#f6d36b', '#fff6d1']),
  p('p13', 'Butter Croissant', 'อบใหม่ทุกเช้า', 55, 'bakery', ['#d9a35f', '#d9a35f']),
  p('p14', 'Banana Bread', 'กล้วยหอม วอลนัท', 65, 'bakery', ['#9b6a3f', '#9b6a3f']),
]

export const localBanners: Banner[] = [{ code: 'MELLOW20', text: 'ใช้โค้ด MELLOW20 ลด 20% ทั้งตะกร้า', percent: 20 }]

// ---------- ข้อมูลเมล็ด / ใบชา (แสดงในหน้าเมนู) ----------
export type BeanInfo = {
  kind: 'coffee' | 'tea'
  origin: string
  process?: string
  roast?: number // 1 = คั่วอ่อน … 5 = คั่วเข้ม
  level: string // คำอธิบายระดับคั่ว / เกรดชา
  notes: string[] // โน้ตรสชาติ
}
const HOUSE: BeanInfo = {
  kind: 'coffee', origin: 'ดอยช้าง เชียงราย 60% · ซิดาโม เอธิโอเปีย 40%', process: 'Washed',
  roast: 3, level: 'คั่วกลาง', notes: ['คาราเมล', 'ช็อกโกแลตนม', 'อัลมอนด์'],
}
const beanByProduct: Record<string, BeanInfo> = {
  p1: { ...HOUSE, roast: 4, level: 'คั่วกลางค่อนเข้ม', notes: ['ดาร์กช็อกโกแลต', 'น้ำตาลอ้อย', 'ครีมมี่'] },
  p2: { ...HOUSE, notes: ['น้ำผึ้งดอกไม้', 'ข้าวโอ๊ตอบ', 'คาราเมล'] },
  p3: { kind: 'coffee', origin: 'เยอร์กาเชฟ เอธิโอเปีย', process: 'Natural', roast: 2, level: 'คั่วอ่อน', notes: ['พีช', 'มะลิ', 'ชาดำ'] },
  p4: { kind: 'coffee', origin: 'ดอยช้าง เชียงราย', process: 'Honey', roast: 3, level: 'คั่วกลาง', notes: ['ถั่วคั่ว', 'คาราเมล', 'ส้มอ่อนๆ'] },
  p7: { kind: 'coffee', origin: 'ซิดาโม เอธิโอเปีย', process: 'Washed', roast: 2, level: 'คั่วอ่อนค่อนกลาง', notes: ['มะพร้าวอ่อน', 'ส้ม', 'ดอกไม้ขาว'] },
  p10: { kind: 'tea', origin: 'อุจิ เกียวโต ญี่ปุ่น', process: 'บดหินแบบดั้งเดิม', level: 'เกรดพิธีชง', notes: ['อูมามิ', 'หญ้าสด', 'ถั่วขาว'] },
  p11: { kind: 'tea', origin: 'ชาอัสสัม ไร่ในเชียงราย', process: 'หมักเต็มใบ', level: 'ชงเข้มแบบไทย', notes: ['วานิลลา', 'มอลต์', 'ดอกไม้แห้ง'] },
}
export function beanFor(p: Pick<Product, 'id' | 'category'>): BeanInfo | null {
  return beanByProduct[p.id] ?? (p.category === 'coffee' || p.category === 'signature' ? HOUSE : null)
}

// ---------- เมนูประจำฤดู (ภาพหลักหน้าแรก) ----------
export function seasonNow(d = new Date()) {
  const m = d.getMonth() + 1
  if (m >= 11 || m <= 2) return { key: 'cool' as const, name: 'ฤดูหนาว', en: 'Cool season', line: 'อุ่นๆ รับลมหนาวต้นปี' }
  if (m <= 5) return { key: 'hot' as const, name: 'ฤดูร้อน', en: 'Hot season', line: 'เย็นชื่นใจ คลายร้อนกลางวัน' }
  return { key: 'rain' as const, name: 'ฤดูฝน', en: 'Rainy season', line: 'แก้วโปรดสำหรับวันฝนพรำ' }
}
export function seasonalPick(products: Product[]): Product | undefined {
  const s = seasonNow().key
  const ok = products.filter((p) => p.active && !p.soldOut && p.category !== 'bakery')
  if (s === 'cool') return ok.find((p) => p.hot && p.category === 'signature') ?? ok.find((p) => p.hot) ?? ok[0]
  if (s === 'hot') return ok.find((p) => p.category === 'fruity') ?? ok.find((p) => !p.hot && p.category === 'tea') ?? ok[0]
  return ok.find((p) => p.category === 'signature' && p.badge) ?? ok.find((p) => p.category === 'signature') ?? ok[0]
}
