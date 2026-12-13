import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useMenu } from './menu'
import { supabase } from './lib/supabase'
import type { Order } from './lib/db'
import { deliveryFeeFor, type PaymentMethod } from './data'

export type CartOptions = {
  sweetness?: string
  ice?: string
  toppings: string[] // id ของท็อปปิ้ง
  note: string
}
export type CartLine = CartOptions & { key: string; productId: string; qty: number }
type Mode = 'pickup' | 'delivery'
export type MyOrder = { id: string; no: number; createdAt: string; total: number }

type State = {
  userName: string
  phone: string
  address: string
  balance: number
  points: number
  stamps: number
  checkInDay: number // จำนวนวันที่เช็คอินแล้ว (0-7)
  lastCheckIn: string | null
  cart: CartLine[]
  mode: Mode
  branchId: string
  payment: PaymentMethod
  lastChoice: { sweetness?: string; ice?: string } // จำความหวาน/น้ำแข็งล่าสุด ใช้เป็นค่าเริ่มต้นแก้วถัดไป
  myOrders: MyOrder[]
  demoOrders: Order[] // ใช้เฉพาะโหมดทดลอง (ยังไม่เชื่อมฐานข้อมูล)
}

const initial: State = {
  userName: 'คุณลูกค้า',
  phone: '',
  address: '',
  balance: 0,
  points: 0,
  stamps: 0,
  checkInDay: 0,
  lastCheckIn: null,
  cart: [],
  mode: 'pickup',
  branchId: 'siam',
  payment: 'cash',
  lastChoice: {},
  myOrders: [],
  demoOrders: [],
}

const KEY = 'mellow-state-v4'

// เมนูเดียวกันที่ตัวเลือกเหมือนกันจะรวมเป็นบรรทัดเดียว
const lineKey = (productId: string, o: CartOptions) =>
  [productId, o.sweetness ?? '', o.ice ?? '', [...o.toppings].sort().join('+'), o.note.trim()].join('|')

function useStoreValue() {
  const menu = useMenu()
  const [state, setState] = useState<State>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? { ...initial, ...JSON.parse(raw) } : initial
    } catch {
      return initial
    }
  })
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  const today = new Date().toDateString()
  const checkedInToday = state.lastCheckIn === today

  const cartCount = state.cart.reduce((s, l) => s + l.qty, 0)
  const cartTotal = state.cart.reduce((s, l) => s + menu.unitPrice(l.productId, l.toppings) * l.qty, 0)
  // สาขาที่เลือก (ถ้าสาขาเดิมไม่มีแล้ว ใช้สาขาแรกที่เปิด)
  const branch = menu.branches.find((b) => b.id === state.branchId) ?? menu.branches.find((b) => b.isOpen) ?? menu.branches[0]

  return useMemo(() => {
    // ส่งออเดอร์: เชื่อมฐานข้อมูลแล้ว → ให้เซิร์ฟเวอร์คำนวณราคา, ยังไม่เชื่อม → เก็บในเครื่อง
    const placeOrder = async (promoCode: string | null): Promise<string> => {
      const items = state.cart.map((l) => ({
        product_id: l.productId, qty: l.qty, sweetness: l.sweetness, ice: l.ice, topping_ids: l.toppings, note: l.note,
      }))
      let id: string, no: number, total: number
      if (supabase) {
        const { data, error } = await supabase.rpc('place_order', {
          p_customer_name: state.userName, p_phone: state.phone || null, p_mode: state.mode,
          p_branch_id: branch?.id, p_address: state.mode === 'delivery' ? state.address : null,
          p_items: items, p_promo_code: promoCode, p_payment_method: state.payment,
        })
        if (error) throw new Error(error.message)
        const row = (data as { id: string; order_no: number; total: number }[])[0]
        id = row.id; no = row.order_no; total = Number(row.total)
      } else {
        const percent = promoCode ? menu.banners.find((b) => b.code === promoCode)?.percent ?? 0 : 0
        const discount = Math.round((cartTotal * percent) / 100)
        const fee = deliveryFeeFor(branch, state.mode, cartTotal - discount)
        id = crypto.randomUUID(); no = state.demoOrders.length + 1; total = cartTotal - discount + fee
        const order: Order = {
          id, order_no: no, created_at: new Date().toISOString(), status: 'received', mode: state.mode,
          store: branch?.name, branch_id: branch?.id, payment_method: state.payment, delivery_fee: fee, items: state.cart.map((l) => ({
            product_id: l.productId, name: menu.productById.get(l.productId)?.name ?? '', qty: l.qty,
            unit_price: menu.unitPrice(l.productId, l.toppings), sweetness: l.sweetness, ice: l.ice, note: l.note,
            toppings: l.toppings.map((t) => menu.topById.get(t)!).filter(Boolean),
          })),
          subtotal: cartTotal, discount, total, payment_status: 'unpaid',
        }
        setState((s) => ({ ...s, demoOrders: [order, ...s.demoOrders] }))
      }
      setState((s) => ({
        ...s,
        cart: [],
        stamps: Math.min(10, s.stamps + cartCount),
        points: s.points + Math.floor(total / 25),
        myOrders: [{ id, no, createdAt: new Date().toISOString(), total }, ...s.myOrders].slice(0, 30),
      }))
      return id
    }

    return {
      state,
      toast,
      checkedInToday,
      cartCount,
      cartTotal,
      placeOrder,
      notify: setToast,
      setMode: (mode: Mode) => setState((s) => ({ ...s, mode })),
      branch,
      setBranch: (branchId: string) => setState((s) => ({ ...s, branchId })),
      setPayment: (payment: PaymentMethod) => setState((s) => ({ ...s, payment })),
      // โหมดทดลองในเครื่อง: จำลองว่าตรวจสลิปผ่าน
      markLocalPaid: (id: string) =>
        setState((s) => ({ ...s, demoOrders: s.demoOrders.map((o) => (o.id === id ? { ...o, payment_status: 'paid', verify_note: 'เดโม: จำลองการตรวจสลิปผ่าน', paid_at: new Date().toISOString() } : o)) })),
      setName: (userName: string) => setState((s) => ({ ...s, userName })),
      setContact: (c: { userName?: string; phone?: string; address?: string }) => setState((s) => ({ ...s, ...c })),
      topUp: (amount: number) => setState((s) => ({ ...s, balance: s.balance + amount })),
      addPoints: (n: number) => setState((s) => ({ ...s, points: s.points + n })),
      addToCart: (productId: string, qty: number, opts: CartOptions) =>
        setState((s) => {
          const key = lineKey(productId, opts)
          const exists = s.cart.some((l) => l.key === key)
          const cart = exists
            ? s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
            : [...s.cart, { ...opts, note: opts.note.trim(), key, productId, qty }]
          const lastChoice = { sweetness: opts.sweetness ?? s.lastChoice.sweetness, ice: opts.ice ?? s.lastChoice.ice }
          return { ...s, cart, lastChoice }
        }),
      changeQty: (key: string, delta: number) =>
        setState((s) => ({
          ...s,
          cart: s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0),
        })),
      checkIn: (reward: number) =>
        setState((s) => ({ ...s, points: s.points + reward, checkInDay: (s.checkInDay % 7) + 1, lastCheckIn: today })),
    }
  }, [state, toast, checkedInToday, cartCount, cartTotal, today, menu, branch])
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue()
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}
