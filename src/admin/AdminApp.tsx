import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, ClipboardList, Coffee, History, LayoutGrid, LogOut, Percent, Settings, Sparkles, Store, Users } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { Mark, Wordmark } from '../components/Logo'
import { DEMO } from '../config'
import { AdminCtx, type Role } from './AdminContext'
import ReportsAdmin from './ReportsAdmin'
import OrderHistory from './OrderHistory'
import BranchesAdmin from './BranchesAdmin'
import TeamAdmin from './TeamAdmin'
import SettingsAdmin from './SettingsAdmin'
import { Btn, Field, Input } from './ui'
import OrdersBoard from './OrdersBoard'
import ProductsAdmin from './ProductsAdmin'
import CategoriesAdmin from './CategoriesAdmin'
import ToppingsAdmin from './ToppingsAdmin'
import PromosAdmin from './PromosAdmin'

// staff เห็นแค่แท็บที่มี staff: true (ฐานข้อมูลก็บล็อกสิทธิ์ซ้ำอีกชั้น)
const tabs = [
  { to: '/admin', label: 'ออเดอร์สด', Icon: ClipboardList, end: true, staff: true },
  { to: '/admin/reports', label: 'ยอดขาย', Icon: BarChart3 },
  { to: '/admin/history', label: 'ประวัติออเดอร์', Icon: History },
  { to: '/admin/menu', label: 'เมนู / ของหมด', Icon: Coffee, staff: true },
  { to: '/admin/categories', label: 'หมวดหมู่', Icon: LayoutGrid },
  { to: '/admin/toppings', label: 'ท็อปปิ้ง', Icon: Sparkles },
  { to: '/admin/promos', label: 'โปรโมชัน', Icon: Percent },
  { to: '/admin/branches', label: 'สาขา', Icon: Store, staff: true },
  { to: '/admin/team', label: 'ทีมงาน', Icon: Users },
  { to: '/admin/settings', label: 'ตั้งค่าร้าน', Icon: Settings },
]

export default function AdminApp() {
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<Role | null | undefined>(undefined) // undefined = กำลังตรวจ, null = ไม่มีสิทธิ์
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
    if (!supabase || !session) { setRole(undefined); return }
    supabase.rpc('my_role').then(({ data }) => setRole((data as Role | null) ?? null))
    supabase.rpc('is_demo_admin').then(({ data }) => setIsDemo(!!data))
  }, [session])

  if (!supabase) {
    return (
      <Shell>
        <div className="mx-auto max-w-md p-8 text-center">
          <h1 className="serif text-[28px] font-semibold">ยังไม่ได้เชื่อมฐานข้อมูล</h1>
          <p className="mt-2 text-espresso-soft">ตั้งค่า Supabase ตามขั้นตอนใน README (หัวข้อ "ตั้งค่าระบบหลังร้าน") แล้ว deploy ใหม่ หน้านี้จะใช้งานได้</p>
          <Btn className="mt-6" onClick={() => nav('/')}>กลับหน้าร้าน</Btn>
        </div>
      </Shell>
    )
  }
  if (!ready) return <Shell><p className="p-10 text-center">กำลังโหลด...</p></Shell>
  if (!session) return <Shell><Login /></Shell>
  if (role === undefined) return <Shell><p className="p-10 text-center">กำลังตรวจสิทธิ์...</p></Shell>
  if (!role) {
    return (
      <Shell>
        <div className="mx-auto max-w-md p-8 text-center">
          <h1 className="text-xl font-semibold">บัญชีนี้ยังไม่ได้อยู่ในทีม</h1>
          <p className="mt-2 text-sm">แจ้งเจ้าของร้านให้เพิ่มอีเมลนี้ในหน้า "ทีมงาน"</p>
          <p className="mt-2 text-sm text-espresso-soft">{session.user.email}</p>
          <Btn className="mt-6" onClick={() => supabase!.auth.signOut()}>ออกจากระบบ</Btn>
        </div>
      </Shell>
    )
  }

  return (
    <AdminCtx.Provider value={{ isDemo, role }}>
    <Shell>
      {isDemo && (
        <div className="bg-espresso px-4 py-2 text-center text-sm text-cream/85">
          โหมดเดโม ({role === 'owner' ? 'เจ้าของร้าน' : 'พนักงาน'}) · ลองได้ทุกอย่าง ข้อมูลรีเซ็ตทุกต้นชั่วโมง · ลบข้อมูลไม่ได้ ·{' '}
          <button className="underline" onClick={async () => { await supabase!.auth.signInWithPassword({ email: role === 'owner' ? DEMO.staffEmail : DEMO.ownerEmail, password: DEMO.password }); nav('/admin') }}>
            สลับเป็น{role === 'owner' ? 'พนักงาน' : 'เจ้าของร้าน'}
          </button>{' '}· <a href="#/showcase" className="underline">หน้าโชว์คู่</a>
        </div>
      )}
      <div className="mx-auto flex max-w-6xl flex-col md:flex-row">
        <nav className="sticky top-0 z-20 flex gap-1 overflow-x-auto bg-cream p-3 no-scrollbar md:h-screen md:w-52 md:flex-col md:p-4">
          <div className="hidden items-center gap-2.5 px-3 pb-5 md:flex"><Mark className="h-8 w-8" /><p><Wordmark className="block text-lg" /><span className="block text-xs text-espresso-soft">หลังร้าน · {role === 'owner' ? 'เจ้าของร้าน' : 'พนักงาน'}</span></p></div>
          {tabs.filter((t) => role === 'owner' || t.staff).map(({ to, label, Icon, end }) => (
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
            {role === 'owner' && <Route path="/admin/categories" element={<CategoriesAdmin />} />}
            {role === 'owner' && <Route path="/admin/toppings" element={<ToppingsAdmin />} />}
            <Route path="/admin/branches" element={<BranchesAdmin />} />
            {role === 'owner' && (
              <>
                <Route path="/admin/promos" element={<PromosAdmin />} />
                <Route path="/admin/reports" element={<ReportsAdmin />} />
                <Route path="/admin/history" element={<OrderHistory />} />
                <Route path="/admin/team" element={<TeamAdmin />} />
                <Route path="/admin/settings" element={<SettingsAdmin />} />
              </>
            )}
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

  const [signup, setSignup] = useState(false)
  const [info, setInfo] = useState<string | null>(null)

  const demoLogin = async (as: 'owner' | 'staff' = 'owner') => {
    setBusy(true)
    const { error } = await supabase!.auth.signInWithPassword({ email: as === 'owner' ? DEMO.ownerEmail : DEMO.staffEmail, password: DEMO.password })
    setBusy(false)
    setErr(error ? 'ยังไม่ได้เปิดบัญชีเดโม (ดูขั้นตอนใน README)' : null)
  }
  // ลิงก์ #/admin?demo=1 → เข้าบัญชีเดโมอัตโนมัติ (ใช้ในหน้าโชว์คู่)
  useEffect(() => {
    const q = new URLSearchParams(search).get('demo')
    if (DEMO.enabled && q) demoLogin(q === 'staff' ? 'staff' : 'owner')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form
      className="mx-auto mt-16 max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-soft"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        if (signup) {
          const { data, error } = await supabase!.auth.signUp({ email, password })
          setBusy(false)
          if (error) return setErr(error.message)
          setErr(null)
          setInfo(data.session ? 'สมัครแล้ว แจ้งเจ้าของร้านให้เพิ่มอีเมลนี้ในหน้า "ทีมงาน"' : 'สมัครแล้ว กรุณายืนยันอีเมลในกล่องจดหมาย จากนั้นแจ้งเจ้าของร้านให้เพิ่มเข้าทีม')
          return
        }
        const { error } = await supabase!.auth.signInWithPassword({ email, password })
        setBusy(false)
        setErr(error ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' : null)
      }}
    >
      <Mark className="h-12 w-12" />
      <h1 className="serif text-[28px] font-semibold">{signup ? 'สมัครบัญชีพนักงาน' : 'เข้าสู่ระบบหลังร้าน'}</h1>
      <Field label="อีเมล"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /></Field>
      <Field label="รหัสผ่าน" hint={signup ? 'อย่างน้อย 6 ตัว' : undefined}><Input type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete={signup ? 'new-password' : 'current-password'} /></Field>
      {err && <p className="text-sm text-red-700">{err}</p>}
      {info && <p className="rounded-xl bg-sage-soft p-3 text-sm">{info}</p>}
      <Btn tone="clay" className="w-full py-3" disabled={busy}>{busy ? 'กำลังดำเนินการ...' : signup ? 'สมัคร' : 'เข้าสู่ระบบ'}</Btn>
      <button type="button" onClick={() => { setSignup(!signup); setErr(null); setInfo(null) }} className="block w-full text-center text-sm text-clay underline">
        {signup ? 'มีบัญชีแล้ว? เข้าสู่ระบบ' : 'พนักงานใหม่? สมัครบัญชีพนักงาน'}
      </button>
      {DEMO.enabled && (
        <div className="border-t border-cream-deep pt-4 text-center">
          <p className="mb-2 text-sm font-medium">ลองใช้งานเดโม</p>
          <div className="grid grid-cols-2 gap-2">
            <Btn type="button" tone="dark" className="py-3" disabled={busy} onClick={() => demoLogin('owner')}>เข้าแบบเจ้าของร้าน</Btn>
            <Btn type="button" tone="ghost" className="py-3" disabled={busy} onClick={() => demoLogin('staff')}>เข้าแบบพนักงาน</Btn>
          </div>
          <p className="mt-2 text-xs text-espresso-soft">รหัสผ่านเดโม: {DEMO.password}</p>
        </div>
      )}
    </form>
  )
}
