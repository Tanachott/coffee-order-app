// แปลงข้อมูลระหว่างตารางใน Supabase ↔ type ในแอป
import type { Branch, Category, PaymentMethod, PaymentStatus, Product, ShopSettings, Topping } from '../data'

/* eslint-disable @typescript-eslint/no-explicit-any */
export const toCategory = (r: any): Category => ({
  id: r.id, name: r.name, emoji: r.emoji, sortOrder: r.sort_order, defaultToppings: r.default_topping_ids ?? [],
})
export const fromCategory = (c: Category) => ({
  id: c.id, name: c.name, emoji: c.emoji, sort_order: c.sortOrder, default_topping_ids: c.defaultToppings,
})

export const toTopping = (r: any): Topping => ({
  id: r.id, name: r.name, price: Number(r.price), active: r.active, sortOrder: r.sort_order,
})
export const fromTopping = (t: Topping) => ({ id: t.id, name: t.name, price: t.price, active: t.active, sort_order: t.sortOrder })

export const toProduct = (r: any): Product => ({
  id: r.id, name: r.name, desc: r.description ?? '', price: Number(r.price), category: r.category_id,
  colors: [r.colors?.[0] ?? '#c9a27d', r.colors?.[1] ?? '#eadbc6'], imageUrl: r.image_url, hot: r.hot, badge: r.badge,
  toppings: r.topping_ids, hasSweetness: r.has_sweetness, hasIce: r.has_ice, soldOut: r.sold_out, active: r.active,
  sortOrder: r.sort_order,
})
export const fromProduct = (p: Product) => ({
  id: p.id, name: p.name, description: p.desc, price: p.price, category_id: p.category, colors: p.colors,
  image_url: p.imageUrl || null, hot: p.hot, badge: p.badge || null, topping_ids: p.toppings ?? null,
  has_sweetness: p.hasSweetness, has_ice: p.hasIce, sold_out: p.soldOut, active: p.active, sort_order: p.sortOrder,
})

export const toBranch = (r: any): Branch => ({
  id: r.id, name: r.name, address: r.address, hours: r.hours, isOpen: r.is_open, pickup: r.pickup, delivery: r.delivery,
  deliveryFee: Number(r.delivery_fee), freeDeliveryMin: Number(r.free_delivery_min), sortOrder: r.sort_order,
})
export const fromBranch = (b: Branch) => ({
  id: b.id, name: b.name, address: b.address, hours: b.hours, is_open: b.isOpen, pickup: b.pickup, delivery: b.delivery,
  delivery_fee: b.deliveryFee, free_delivery_min: b.freeDeliveryMin, sort_order: b.sortOrder,
})

export type OrderStatus = 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled'
export type OrderItem = {
  product_id: string; name: string; qty: number; unit_price: number
  sweetness?: string | null; ice?: string | null; toppings: { id: string; name: string; price: number }[]; note?: string
}
export type Order = {
  id: string; order_no: number; created_at: string; status: OrderStatus; mode: 'pickup' | 'delivery'
  store?: string | null; address?: string | null; customer_name?: string; phone?: string | null
  items: OrderItem[]; subtotal: number; discount: number; total: number; promo_code?: string | null
  delivery_fee?: number; payment_method?: PaymentMethod; branch_id?: string | null
  payment_status?: PaymentStatus; verify_note?: string | null; slip_path?: string | null; paid_at?: string | null
}

export const toSettings = (r: any): ShopSettings => ({
  shopName: r.shop_name ?? '', promptpayId: r.promptpay_id ?? '', promptpayName: r.promptpay_name ?? '',
})

// แปลงตัวเลขจาก Postgres (numeric มาเป็น string)
export const normOrder = (o: any): Order => ({
  ...o, subtotal: Number(o.subtotal), discount: Number(o.discount), total: Number(o.total), delivery_fee: Number(o.delivery_fee ?? 0),
})

export const statusLabel: Record<OrderStatus, string> = {
  received: 'รับออเดอร์แล้ว',
  preparing: 'กำลังทำ',
  ready: 'พร้อมรับ',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
}
