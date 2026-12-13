import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from './lib/supabase'
import { toBranch, toCategory, toProduct, toSettings, toTopping } from './lib/db'
import { localBanners, localBranches, localCategories, localProducts, localSettings, localToppings, type Banner, type Branch, type Category, type Product, type ShopSettings, type Topping } from './data'

type MenuState = { categories: Category[]; products: Product[]; toppings: Topping[]; banners: Banner[]; branches: Branch[]; settings: ShopSettings }

const local: MenuState = { categories: localCategories, products: localProducts, toppings: localToppings, banners: localBanners, branches: localBranches, settings: localSettings }

function useMenuValue() {
  const [menu, setMenu] = useState<MenuState>(supabase ? { categories: [], products: [], toppings: [], banners: [], branches: [], settings: { shopName: '', promptpayId: '', promptpayName: '' } } : local)
  const [loading, setLoading] = useState(!!supabase)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!supabase) return
    const [c, p, t, b, br, st] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('products').select('*').order('sort_order'),
      supabase.from('toppings').select('*').order('sort_order'),
      supabase.from('promotions').select('code,description,percent,show_banner,active').eq('show_banner', true).eq('active', true),
      supabase.from('branches').select('*').order('sort_order'),
      supabase.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
    ])
    const err = c.error || p.error || t.error || b.error || br.error
    if (err) {
      setError(err.message)
    } else {
      setError(null)
      setMenu({
        categories: c.data!.map(toCategory),
        products: p.data!.map(toProduct),
        toppings: t.data!.map(toTopping),
        branches: br.data!.map(toBranch),
        settings: st.data ? toSettings(st.data) : { shopName: '', promptpayId: '', promptpayName: '' },
        banners: b.data!.map((r) => ({ code: r.code, text: r.description || `ใช้โค้ด ${r.code} ลด ${r.percent}%`, percent: r.percent })),
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
    // กลับมาที่แท็บ → โหลดเมนูใหม่ (เผื่อผู้จัดการเพิ่งตั้งของหมด)
    const onFocus = () => reload()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [reload])

  const helpers = useMemo(() => {
    const topById = new Map(menu.toppings.map((t) => [t.id, t]))
    const productById = new Map(menu.products.map((p) => [p.id, p]))
    const toppingsFor = (p: Product): Topping[] => {
      const ids = p.toppings ?? menu.categories.find((c) => c.id === p.category)?.defaultToppings ?? []
      return ids.map((id) => topById.get(id)).filter((t): t is Topping => !!t && t.active).sort((a, b) => a.sortOrder - b.sortOrder)
    }
    const unitPrice = (productId: string, toppingIds: string[]) =>
      (productById.get(productId)?.price ?? 0) + toppingIds.reduce((s, id) => s + (topById.get(id)?.price ?? 0), 0)
    return { toppingsFor, unitPrice, topById, productById }
  }, [menu])

  // ลูกค้าเห็นเฉพาะเมนูที่เปิดขาย
  const visibleProducts = useMemo(() => menu.products.filter((p) => p.active), [menu.products])

  return { ...menu, visibleProducts, loading, error, reload, ...helpers }
}

type Menu = ReturnType<typeof useMenuValue>
const Ctx = createContext<Menu | null>(null)

export function MenuProvider({ children }: { children: ReactNode }) {
  const v = useMenuValue()
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}

export function useMenu() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMenu must be used inside MenuProvider')
  return v
}
