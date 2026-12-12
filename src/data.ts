// ข้อมูลตัวอย่าง (placeholder) — เปลี่ยนเป็นเมนูจริงของร้านได้ที่ไฟล์นี้
export const SHOP_NAME = 'Bluebean Coffee'

export type Category = { id: string; name: string; icon: string }
export type Product = {
  id: string
  name: string
  tag?: string
  price: number
  category: string
  color: string // สีของเครื่องดื่มในรูปแก้ว (placeholder)
  topping?: string
}

export const categories: Category[] = [
  { id: 'again', name: 'สั่งซื้ออีกครั้ง', icon: '🛍️' },
  { id: 'seasonal', name: 'ซีรีส์หน้าหนาว', icon: '❄️' },
  { id: 'combo', name: 'เครื่องดื่ม + ขนม', icon: '🥐' },
  { id: 'coconut', name: 'ซีรีส์มะพร้าว', icon: '🥥' },
  { id: 'recommend', name: 'แนะนำ', icon: '💙' },
  { id: 'classic', name: 'คลาสสิก', icon: '☕' },
  { id: 'chocolate', name: 'ช็อกโกแลต', icon: '🍫' },
  { id: 'tea', name: 'ชาและมัทฉะ', icon: '🍵' },
]

export const products: Product[] = [
  { id: 'p1', name: 'Iced Matcha Latte', tag: 'PURE & EARTHY', price: 75, category: 'again', color: '#8fb573', topping: '#f1f3e8' },
  { id: 'p2', name: 'Iced Vanilla Snow Latte', price: 85, category: 'seasonal', color: '#e9d8bd', topping: '#ffffff' },
  { id: 'p3', name: 'Iced Triple Cocoa', price: 95, category: 'seasonal', color: '#6b4430', topping: '#a77a5c' },
  { id: 'p4', name: 'Berry Cream Frappé', price: 95, category: 'seasonal', color: '#e98b8b', topping: '#ffffff' },
  { id: 'p5', name: 'Latte + Butter Croissant', price: 110, category: 'combo', color: '#c79a6b' },
  { id: 'p6', name: 'Americano + Brownie', price: 99, category: 'combo', color: '#3b2418' },
  { id: 'p7', name: 'Coconut Cold Brew', price: 85, category: 'coconut', color: '#8a6347', topping: '#f7f2e8' },
  { id: 'p8', name: 'Iced Coconut Latte', price: 89, category: 'coconut', color: '#d9c3a5', topping: '#ffffff' },
  { id: 'p9', name: 'Iced Spanish Latte', tag: 'BEST SELLER', price: 79, category: 'recommend', color: '#c69a6d' },
  { id: 'p10', name: 'Salted Caramel Latte', price: 85, category: 'recommend', color: '#b5835a', topping: '#e6b15e' },
  { id: 'p11', name: 'Americano', price: 55, category: 'classic', color: '#2f1d14' },
  { id: 'p12', name: 'Cappuccino', price: 65, category: 'classic', color: '#b78b62', topping: '#f2e6d6' },
  { id: 'p13', name: 'Café Latte', price: 65, category: 'classic', color: '#caa27a' },
  { id: 'p14', name: 'Iced Chocolate', price: 69, category: 'chocolate', color: '#5a3727' },
  { id: 'p15', name: 'Hazelnut Chocolate', price: 79, category: 'chocolate', color: '#7a4c33', topping: '#d8b48a' },
  { id: 'p16', name: 'Iced Thai Tea', price: 59, category: 'tea', color: '#e08a3c' },
  { id: 'p17', name: 'Hojicha Latte', price: 75, category: 'tea', color: '#a77b57' },
]

export const stores = ['สาขาสยาม', 'สาขาอโศก', 'สาขาอารีย์', 'สาขาบางนา']

export const promo = { code: 'BLUE30', text: 'กรอกโค้ด BLUE30 ลด 30% ซีรีส์หน้าหนาว', percent: 30 }

// คะแนนเช็คอิน 7 วัน
export const checkInRewards = [1, 1, 1, 3, 1, 1, 21]
