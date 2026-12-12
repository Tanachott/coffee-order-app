// ข้อมูลตัวอย่าง (placeholder) — เปลี่ยนเป็นเมนูจริงของร้านได้ที่ไฟล์นี้
export const SHOP_NAME = 'Mellow Roast'

export type Category = { id: string; name: string; emoji: string }
export type Product = {
  id: string
  name: string
  desc: string
  price: number
  category: string
  colors: [string, string] // สีชั้นล่าง/ชั้นบนของเครื่องดื่ม (ใช้วาดรูป placeholder)
  hot?: boolean
  badge?: string
}

export const categories: Category[] = [
  { id: 'signature', name: 'ซิกเนเจอร์', emoji: '✨' },
  { id: 'coffee', name: 'กาแฟ', emoji: '☕' },
  { id: 'noncoffee', name: 'ไม่ใช่กาแฟ', emoji: '🥛' },
  { id: 'tea', name: 'ชา', emoji: '🍵' },
  { id: 'fruity', name: 'ผลไม้', emoji: '🍑' },
  { id: 'bakery', name: 'เบเกอรี่', emoji: '🥐' },
]

export const products: Product[] = [
  { id: 'p1', name: 'Mellow Dirty', desc: 'ช็อตเอสเปรสโซ่บนนมสดเย็นจัด', price: 79, category: 'signature', colors: ['#f1e6d4', '#4a2c1d'], badge: 'ขายดี' },
  { id: 'p2', name: 'Honey Oat Latte', desc: 'นมโอ๊ต น้ำผึ้งดอกไม้', price: 85, category: 'signature', colors: ['#d8b58c', '#efe0c8'] },
  { id: 'p3', name: 'Peach Cold Brew', desc: 'โคลด์บรูว์ ชาพีช สดชื่น', price: 89, category: 'signature', colors: ['#7a4527', '#f2a27c'], badge: 'ใหม่' },
  { id: 'p4', name: 'Americano', desc: 'เมล็ดคั่วกลาง หอมถั่วและคาราเมล', price: 55, category: 'coffee', colors: ['#2e1c14', '#2e1c14'] },
  { id: 'p5', name: 'Latte', desc: 'นมสดเนียนนุ่ม', price: 65, category: 'coffee', colors: ['#c9a27d', '#eadbc6'], hot: true },
  { id: 'p6', name: 'Cappuccino', desc: 'ฟองนมหนานุ่ม', price: 65, category: 'coffee', colors: ['#a77a56', '#f5ece0'], hot: true },
  { id: 'p7', name: 'Coconut Espresso', desc: 'น้ำมะพร้าวกับเอสเปรสโซ่', price: 75, category: 'coffee', colors: ['#f3efe3', '#5a3726'] },
  { id: 'p8', name: 'Cocoa Cloud', desc: 'โกโก้เข้มข้น ท็อปครีมชีส', price: 75, category: 'noncoffee', colors: ['#5c3a2a', '#f7efe6'] },
  { id: 'p9', name: 'Strawberry Milk', desc: 'ซอสสตรอว์เบอร์รีทำเอง', price: 69, category: 'noncoffee', colors: ['#f3b5b5', '#fbeaea'] },
  { id: 'p10', name: 'Matcha Latte', desc: 'มัทฉะเกรดพิธีชง', price: 79, category: 'tea', colors: ['#f0ecd9', '#8fae6a'] },
  { id: 'p11', name: 'Thai Tea', desc: 'ชาไทยหอมเข้ม หวานน้อยได้', price: 59, category: 'tea', colors: ['#e18a43', '#f5d9b8'] },
  { id: 'p12', name: 'Yuzu Soda', desc: 'ส้มยูซุ โซดา ใบมิ้นต์', price: 69, category: 'fruity', colors: ['#f6d36b', '#fff6d1'] },
  { id: 'p13', name: 'Butter Croissant', desc: 'อบใหม่ทุกเช้า', price: 55, category: 'bakery', colors: ['#d9a35f', '#d9a35f'] },
  { id: 'p14', name: 'Banana Bread', desc: 'กล้วยหอม วอลนัท', price: 65, category: 'bakery', colors: ['#9b6a3f', '#9b6a3f'] },
]

export const stores = ['สาขาสยาม', 'สาขาอโศก', 'สาขาอารีย์', 'สาขาบางนา']

export const promo = { code: 'MELLOW20', text: 'ใช้โค้ด MELLOW20 ลด 20% ทุกเมนูซิกเนเจอร์', percent: 20 }

// คะแนนเช็คอิน 7 วัน
export const checkInRewards = [1, 1, 2, 1, 1, 2, 10]
