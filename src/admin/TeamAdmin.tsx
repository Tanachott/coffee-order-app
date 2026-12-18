import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAdmin, type Role } from './AdminContext'
import { Btn, Card, Input } from './ui'

type Member = { user_id: string; email: string; role: Role; is_demo: boolean; last_sign_in_at: string | null }

export default function TeamAdmin() {
  const { isDemo } = useAdmin()
  const [list, setList] = useState<Member[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('staff')
  const [me, setMe] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data } = await supabase!.rpc('list_team')
    setList((data as Member[]) ?? [])
  }, [])
  useEffect(() => {
    load()
    supabase!.auth.getUser().then(({ data }) => setMe(data.user?.id ?? null))
  }, [load])

  const add = async (e = email, r = role) => {
    const { error } = await supabase!.rpc('add_team_member', { p_email: e, p_role: r })
    if (error) return window.alert(error.message)
    setEmail(''); load()
  }
  const remove = async (m: Member) => {
    if (!window.confirm(`เอา ${m.email} ออกจากทีม?`)) return
    const { error } = await supabase!.rpc('remove_team_member', { p_user_id: m.user_id })
    if (error) return window.alert(error.message)
    load()
  }

  return (
    <div>
      <h1 className="serif text-[28px] font-semibold">ทีมงาน</h1>
      <p className="mt-1 text-sm text-espresso-soft">
        เจ้าของร้าน: ทำได้ทุกอย่าง เห็นยอดขาย · พนักงาน: รับออเดอร์ เปลี่ยนสถานะ ตั้งของหมด เปิด/ปิดสาขา (ไม่เห็นยอดขาย แก้ราคาไม่ได้)
      </p>
      <Card className="mt-4">
        <p className="mb-2 text-sm">ให้พนักงานกด <b>"สมัครบัญชีพนักงาน"</b> ที่หน้าเข้าสู่ระบบก่อน แล้วใส่อีเมลที่นี่</p>
        <div className="flex flex-wrap gap-2">
          <Input type="email" placeholder="อีเมลพนักงาน" value={email} onChange={(e) => setEmail(e.target.value)} className="flex-1" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="h-10 rounded-xl border border-sand bg-white px-2">
            <option value="staff">พนักงาน</option>
            <option value="owner">เจ้าของร้าน</option>
          </select>
          <Btn tone="clay" disabled={isDemo || !email} onClick={() => add()}>เพิ่มเข้าทีม</Btn>
        </div>
        {isDemo && <p className="mt-2 text-xs text-espresso-soft">บัญชีเดโมเพิ่ม/ลบทีมงานไม่ได้</p>}
      </Card>
      <div className="mt-4 space-y-2">
        {list.map((m) => (
          <Card key={m.user_id} className="flex flex-wrap items-center gap-3 py-3">
            <span className={`grid h-10 w-10 place-items-center rounded-xl font-semibold ${m.role === 'owner' ? 'bg-espresso text-cream' : 'bg-sage-soft text-sage'}`}>{m.email[0]?.toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{m.email} {m.user_id === me && <span className="text-xs text-espresso-soft">(คุณ)</span>} {m.is_demo && <span className="text-xs text-espresso-soft">(เดโม)</span>}</p>
              <p className="text-xs text-espresso-soft">{m.role === 'owner' ? 'เจ้าของร้าน' : 'พนักงาน'} · เข้าใช้ล่าสุด {m.last_sign_in_at ? new Date(m.last_sign_in_at).toLocaleString('th-TH') : '—'}</p>
            </div>
            {!isDemo && m.user_id !== me && !m.is_demo && (
              <>
                <Btn tone="ghost" onClick={() => add(m.email, m.role === 'owner' ? 'staff' : 'owner')}>เปลี่ยนเป็น{m.role === 'owner' ? 'พนักงาน' : 'เจ้าของ'}</Btn>
                <Btn tone="danger" onClick={() => remove(m)}>เอาออก</Btn>
              </>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
