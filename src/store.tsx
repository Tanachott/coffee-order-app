import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products } from './data'

type CartLine = { productId: string; qty: number }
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
}

const KEY = 'bluebean-state-v1'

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
  const cartTotal = state.cart.reduce((s, l) => s + (products.find((p) => p.id === l.productId)?.price ?? 0) * l.qty, 0)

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
      addPoints: (n: number) => setState((s) => ({ ...s, points: s.points + n })),
      topUp: (amount: number) => setState((s) => ({ ...s, balance: s.balance + amount })),
      addToCart: (productId: string) =>
        setState((s) => {
          const line = s.cart.find((l) => l.productId === productId)
          const cart = line
            ? s.cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l))
            : [...s.cart, { productId, qty: 1 }]
          return { ...s, cart }
        }),
      changeQty: (productId: string, delta: number) =>
        setState((s) => ({
          ...s,
          cart: s.cart
            .map((l) => (l.productId === productId ? { ...l, qty: l.qty + delta } : l))
            .filter((l) => l.qty > 0),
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
