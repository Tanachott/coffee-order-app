import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products, toppings } from './data'

export type CartOptions = {
  sweetness?: string
  ice?: string
  toppings: string[] // id ของท็อปปิ้ง
  note: string
}
export type CartLine = CartOptions & { key: string; productId: string; qty: number }
type Mode = 'pickup' | 'delivery'

type State = {
  userName: string
  balance: number
  points: number
  stamps: number
  checkInDay: number // จำนวนวันที่เช็คอินแล้ว (0-7)
  lastCheckIn: string | null
  cart: CartLine[]
  mode: Mode
  store: string
  lastChoice: { sweetness?: string; ice?: string } // จำความหวาน/น้ำแข็งที่เลือกล่าสุด ใช้เป็นค่าเริ่มต้นครั้งต่อไป
}

const initial: State = {
  userName: 'คุณลูกค้า',
  balance: 0,
  points: 0,
  stamps: 0,
  checkInDay: 0,
  lastCheckIn: null,
  cart: [],
  mode: 'pickup',
  store: 'สาขาสยาม',
  lastChoice: {},
}

const KEY = 'mellow-state-v2'

// ราคาต่อแก้ว = ราคาเมนู + ท็อปปิ้ง
export function unitPrice(productId: string, toppingIds: string[]) {
  const base = products.find((p) => p.id === productId)?.price ?? 0
  return base + toppingIds.reduce((s, id) => s + (toppings[id]?.price ?? 0), 0)
}

// เมนูเดียวกันที่ตัวเลือกเหมือนกันจะรวมเป็นบรรทัดเดียว
const lineKey = (productId: string, o: CartOptions) =>
  [productId, o.sweetness ?? '', o.ice ?? '', [...o.toppings].sort().join('+'), o.note.trim()].join('|')

function useStoreValue() {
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
    const t = setTimeout(() => setToast(null), 2000)
    return () => clearTimeout(t)
  }, [toast])

  const today = new Date().toDateString()
  const checkedInToday = state.lastCheckIn === today

  const cartCount = state.cart.reduce((s, l) => s + l.qty, 0)
  const cartTotal = state.cart.reduce((s, l) => s + unitPrice(l.productId, l.toppings) * l.qty, 0)

  return useMemo(
    () => ({
      state,
      toast,
      checkedInToday,
      cartCount,
      cartTotal,
      notify: setToast,
      setMode: (mode: Mode) => setState((s) => ({ ...s, mode })),
      setStore: (store: string) => setState((s) => ({ ...s, store })),
      setName: (userName: string) => setState((s) => ({ ...s, userName })),
      topUp: (amount: number) => setState((s) => ({ ...s, balance: s.balance + amount })),
      addPoints: (n: number) => setState((s) => ({ ...s, points: s.points + n })),
      addToCart: (productId: string, qty: number, opts: CartOptions) =>
        setState((s) => {
          const key = lineKey(productId, opts)
          const exists = s.cart.some((l) => l.key === key)
          const cart = exists
            ? s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
            : [...s.cart, { ...opts, note: opts.note.trim(), key, productId, qty }]
          const lastChoice = {
            sweetness: opts.sweetness ?? s.lastChoice.sweetness,
            ice: opts.ice ?? s.lastChoice.ice,
          }
          return { ...s, cart, lastChoice }
        }),
      changeQty: (key: string, delta: number) =>
        setState((s) => ({
          ...s,
          cart: s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0),
        })),
      checkout: () =>
        setState((s) => ({ ...s, cart: [], stamps: Math.min(10, s.stamps + cartCount), points: s.points + Math.floor(cartTotal / 25) })),
      checkIn: (reward: number) =>
        setState((s) => ({
          ...s,
          points: s.points + reward,
          checkInDay: (s.checkInDay % 7) + 1,
          lastCheckIn: today,
        })),
    }),
    [state, toast, checkedInToday, cartCount, cartTotal, today],
  )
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
