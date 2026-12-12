import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, Coffee, LayoutGrid, LogOut, Percent, Sparkles } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { SHOP_NAME } from '../data'
import { DEMO } from '../config'
import { AdminCtx } from './AdminContext'
import { Btn, Field, Input } from './ui'
import OrdersBoard from './OrdersBoard'
import ProductsAdmin from './ProductsAdmin'
import CategoriesAdmin from './CategoriesAdmin'
import ToppingsAdmin from './ToppingsAdmin'
import PromosAdmin from './PromosAdmin'

const tabs = [
  { to: '/admin', label: 'ออเดอร์', Icon: ClipboardList, end: true },
  { to: '/admin/menu', label: 'เมนู', Icon: Coffee },
  { to: '/admin/categories', label: 'หมวดหมู่', Icon: LayoutGrid },
  { to: '/admin/toppings', label: 'ท็อปปิ้ง', Icon: Sparkles },
  { to: '/admin/promos', label: 'โปรโมชัน', Icon: Percent },
]

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [isDemo, setIsDemo] = useState(false)
  const [ready, setReady] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase || !session) { setIsAdmin(null); return }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data))
    supabase.rpc('is_demo_admin').then(({ data }) => setIsDemo(!!data))
  }, [session])

  if (!supabase) {
    return (
      <Shell>
        <div className="mx-auto max-w-md p-8 text-center">
          <h1 className="text-2xl font-semibold">ยังไม่ได้เชื่อมฐานข้อมูล</h1>
          <p className="mt-2 text-espresso-soft">ตั้งค่า Supabase ตามขั้นตอนใน README (หัวข้อ "ตั้งค่าระบบหลังร้าน") แล้ว deploy ใหม่ หน้านี้จะใช้งานได้</p>
          <Btn className="mt-6" onClick={() => nav('/')}>กลับหน้าร้าน</Btn>
        </div>
      </Shell>
    )
  }
  if (!ready) return <Shell><p className="p-10 text-center">กำลังโหลด...</p></Shell>
  if (!session) return <Shell><Login /></Shell>
  if (isAdmin === null) return <Shell><p className="p-10 text-center">กำลังตรวจสิทธิ์...</p></Shell>
  if (!isAdmin) {
    return (
      <Shell>
        <div className="mx-auto max-w-md p-8 text-center">
          <h1 className="text-xl font-semibold">บัญชีนี้ไม่ใช่ผู้จัดการ</h1>
          <p className="mt-2 text-sm text-espresso-soft">{session.user.email}</p>
          <Btn className="mt-6" onClick={() => supabase!.auth.signOut()}>ออกจากระบบ</Btn>
        </div>
      </Shell>
    )
  }

  return (
    <AdminCtx.Provider value={{ isDemo }}>
    <Shell>
      {isDemo && (
        <div className="bg-sage px-4 py-2 text-center text-sm text-white">
          โหมดเดโม: ลองแก้เมนู ตั้งของหมด หรือรับออเดอร์ได้เลย · ข้อมูลรีเซ็ตอัตโนมัติทุกต้นชั่วโมง · ลบข้อมูลไม่ได้ ·{' '}
          <a href="#/showcase" className="underline">ดูหน้าโชว์คู่</a>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl flex-col md:flex-row">
        <nav className="sticky top-0 z-20 flex gap-1 overflow-x-auto bg-cream p-3 no-scrollbar md:h-screen md:w-52 md:flex-col md:p-4">
          <p className="hidden px-3 pb-4 text-lg font-semibold md:block">{SHOP_NAME}<span className="block text-xs font-normal text-espresso-soft">ระบบหลังร้าน</span></p>
          {tabs.map(({ to, label, Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm ${isActive ? 'bg-espresso text-cream' : 'hover:bg-cream-deep'}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
          <button onClick={() => supabase!.auth.signOut()} className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm text-espresso-soft hover:bg-cream-deep md:mt-auto">
            <LogOut size={18} /> ออกจากระบบ
          </button>
        </nav>
        <main className="min-w-0 flex-1 p-4 md:p-8">
          <Routes>
            <Route path="/admin" element={<OrdersBoard />} />
            <Route path="/admin/menu" element={<ProductsAdmin />} />
            <Route path="/admin/categories" element={<CategoriesAdmin />} />
            <Route path="/admin/toppings" element={<ToppingsAdmin />} />
            <Route path="/admin/promos" element={<PromosAdmin />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </Shell>
    </AdminCtx.Provider>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="h-full overflow-y-auto bg-cream text-espresso">{children}</div>
}

function Login() {
  const { search } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const demoLogin = async () => {
    setBusy(true)
    const { error } = await supabase!.auth.signInWithPassword({ email: DEMO.email, password: DEMO.password })
    setBusy(false)
    setErr(error ? 'ยังไม่ได้เปิดบัญชีเดโม (ดูขั้นตอนใน README)' : null)
  }
  // ลิงก์ #/admin?demo=1 → เข้าบัญชีเดโมอัตโนมัติ (ใช้ในหน้าโชว์คู่)
  useEffect(() => {
    if (DEMO.enabled && new URLSearchParams(search).get('demo') === '1') demoLogin()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form
      className="mx-auto mt-16 max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-soft"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        const { error } = await supabase!.auth.signInWithPassword({ email, password })
        setBusy(false)
        setErr(error ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : null)
      }}
    >
      <img src="./favicon.svg" alt="" className="h-12 w-12" />
      <h1 className="text-2xl font-semibold">เข้าสู่ระบบผู้จัดการ</h1>
      <Field label="อีเมล"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></Field>
      <Field label="รหัสผ่าน"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" /></Field>
      {err && <p className="text-sm text-red-700">{err}</p>}
      <Btn tone="clay" className="w-full py-3" disabled={busy}>{busy ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</Btn>
      {DEMO.enabled && (
        <div className="border-t border-cream-deep pt-4 text-center">
          <Btn type="button" tone="dark" className="w-full py-3" disabled={busy} onClick={demoLogin}>ลองเข้าหน้าผู้จัดการ (เดโม)</Btn>
          <p className="mt-2 text-xs text-espresso-soft">หรือกรอกเอง: {DEMO.email} / {DEMO.password}</p>
        </div>
      )}
    </form>
  )
}
