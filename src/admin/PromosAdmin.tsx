import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useMenu } from '../menu'
import { useAdmin } from './AdminContext'
import { Btn, Card, Field, Input, Modal, Toggle } from './ui'

type Promo = {
  id?: number; code: string; description: string; percent: number; min_total: number
  active: boolean; show_banner: boolean; starts_at: string | null; ends_at: string | null
}
const blank: Promo = { code: '', description: '', percent: 10, min_total: 0, active: true, show_banner: false, starts_at: null, ends_at: null }
const toLocal = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 16) : '')
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null)

export default function PromosAdmin() {
  const { isDemo } = useAdmin()
  const { reload: reloadMenu } = useMenu()
  const [list, setList] = useState<Promo[]>([])
  const [edit, setEdit] = useState<Promo | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data } = await supabase!.from('promotions').select('*').order('created_at', { ascending: false })
    setList((data ?? []).map((r) => ({ ...r, min_total: Number(r.min_total) })))
  }, [])
  useEffect(() => { load() }, [load])

  const after = () => { load(); reloadMenu() }

  const save = async () => {
    if (!edit) return
    const { id, ...row } = { ...edit, code: edit.code.trim().toUpperCase() }
    if (!row.code) return setErr('ใส่โค้ด')
    const { error } = id ? await supabase!.from('promotions').update(row).eq('id', id) : await supabase!.from('promotions').insert(row)
    if (error) return setErr(error.message.includes('duplicate') ? 'โค้ดนี้มีอยู่แล้ว' : error.message)
    setEdit(null); setErr(null); after()
  }
  const toggle = async (p: Promo, change: Partial<Promo>) => {
    await supabase!.from('promotions').update(change).eq('id', p.id!)
    after()
  }
  const remove = async (p: Promo) => {
    if (!window.confirm(`ลบโค้ด ${p.code}?`)) return
    await supabase!.from('promotions').delete().eq('id', p.id!)
    setEdit(null); after()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="serif text-[28px] font-semibold">โปรโมชัน / โค้ดส่วนลด</h1>
        <Btn tone="clay" onClick={() => setEdit({ ...blank })}>+ เพิ่มโค้ด</Btn>
      </div>
      <p className="mt-1 text-sm text-espresso-soft">"โชว์แบนเนอร์" = แสดงข้อความโปรในหน้าแรกและหน้าเมนู · โค้ดที่ไม่โชว์ ลูกค้าต้องรู้โค้ดเองถึงจะใช้ได้</p>
      <div className="mt-6 space-y-2">
        {list.length === 0 && <p className="text-espresso-soft">ยังไม่มีโค้ด</p>}
        {list.map((p) => (
          <Card key={p.id} className={`flex flex-wrap items-center gap-3 ${p.active ? '' : 'opacity-60'}`}>
            <span className="rounded-xl bg-clay-soft px-3 py-1 font-mono font-semibold text-clay">{p.code}</span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">ลด {p.percent}% {p.min_total > 0 && <span className="text-sm font-normal">(ขั้นต่ำ ฿{p.min_total})</span>}</p>
              <p className="truncate text-xs text-espresso-soft">{p.description || '—'}{p.ends_at && ` · ถึง ${new Date(p.ends_at).toLocaleString('th-TH')}`}</p>
            </div>
            <Toggle on={p.active} onChange={(v) => toggle(p, { active: v })} label="เปิดใช้" />
            <Toggle on={p.show_banner} onChange={(v) => toggle(p, { show_banner: v })} label="โชว์แบนเนอร์" />
            <Btn tone="ghost" onClick={() => setEdit({ ...p })}>แก้ไข</Btn>
          </Card>
        ))}
      </div>
      {edit && (
        <Modal title={edit.id ? `แก้ไข ${edit.code}` : 'เพิ่มโค้ดส่วนลด'} onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <div className="grid grid-cols-[1fr_100px_120px] gap-2">
              <Field label="โค้ด"><Input value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase() })} /></Field>
              <Field label="ลด %"><Input type="number" min={1} max={100} value={edit.percent} onChange={(e) => setEdit({ ...edit, percent: Number(e.target.value) })} /></Field>
              <Field label="ยอดขั้นต่ำ"><Input type="number" min={0} value={edit.min_total} onChange={(e) => setEdit({ ...edit, min_total: Number(e.target.value) })} /></Field>
            </div>
            <Field label="ข้อความโปร" hint="แสดงบนแบนเนอร์"><Input value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="เริ่ม" hint="ไม่ใส่ = ทันที"><Input type="datetime-local" value={toLocal(edit.starts_at)} onChange={(e) => setEdit({ ...edit, starts_at: fromLocal(e.target.value) })} /></Field>
              <Field label="สิ้นสุด" hint="ไม่ใส่ = ไม่หมดอายุ"><Input type="datetime-local" value={toLocal(edit.ends_at)} onChange={(e) => setEdit({ ...edit, ends_at: fromLocal(e.target.value) })} /></Field>
            </div>
            <div className="flex gap-6"><Toggle on={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label="เปิดใช้" /><Toggle on={edit.show_banner} onChange={(v) => setEdit({ ...edit, show_banner: v })} label="โชว์แบนเนอร์" /></div>
            {err && <p className="text-sm text-red-700">{err}</p>}
            <div className="flex gap-2 pt-2">
              {!isDemo && edit.id && <Btn tone="danger" onClick={() => remove(edit)}>ลบ</Btn>}
              <Btn tone="clay" className="flex-1 py-3" onClick={save}>บันทึก</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
