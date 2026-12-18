import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { fromBranch } from '../lib/db'
import { useMenu } from '../menu'
import type { Branch } from '../data'
import { useAdmin } from './AdminContext'
import { Btn, Card, Field, Input, Modal, Toggle } from './ui'

const blank: Branch = { id: '', name: '', address: '', hours: '08:00-18:00', isOpen: true, pickup: true, delivery: true, deliveryFee: 30, freeDeliveryMin: 0, sortOrder: 99 }

export default function BranchesAdmin() {
  const { branches, reload } = useMenu()
  const { isOwner, isDemo } = useAdmin()
  const [edit, setEdit] = useState<{ b: Branch; isNew: boolean } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const setOpen = async (b: Branch, open: boolean) => {
    const { error } = await supabase!.rpc('set_branch_open', { p_id: b.id, p_open: open })
    if (error) window.alert(error.message)
    reload()
  }
  const save = async () => {
    if (!edit) return
    if (!edit.b.name.trim()) return setErr('ใส่ชื่อสาขา')
    const row = fromBranch(edit.b)
    const { error } = edit.isNew
      ? await supabase!.from('branches').insert({ ...row, id: edit.b.id.trim() || undefined })
      : await supabase!.from('branches').update(row).eq('id', edit.b.id)
    if (error) return setErr(error.message)
    setEdit(null); setErr(null); reload()
  }
  const remove = async (b: Branch) => {
    if (!window.confirm(`ลบ ${b.name}? (ถ้าแค่ปิดชั่วคราว ให้ปิดสวิตช์แทน)`)) return
    const { error } = await supabase!.from('branches').delete().eq('id', b.id)
    if (error) window.alert(error.message)
    setEdit(null); reload()
  }
  const set = (c: Partial<Branch>) => edit && setEdit({ ...edit, b: { ...edit.b, ...c } })

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="serif text-[28px] font-semibold">สาขา</h1>
          <p className="text-sm text-espresso-soft">ปิดสวิตช์ = ปิดรับออเดอร์ชั่วคราว ลูกค้าเลือกสาขานี้ไม่ได้</p>
        </div>
        {isOwner && <Btn tone="clay" onClick={() => setEdit({ b: { ...blank }, isNew: true })}>+ เพิ่มสาขา</Btn>}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {branches.map((b) => (
          <Card key={b.id} className={b.isOpen ? '' : 'opacity-70'}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{b.name}</p>
                <p className="text-sm text-espresso-soft">{b.address}</p>
                <p className="mt-1 text-sm">🕒 {b.hours}</p>
              </div>
              <Toggle on={b.isOpen} onChange={(v) => setOpen(b, v)} label={b.isOpen ? 'เปิด' : 'ปิด'} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className={`rounded-lg px-2 py-1 ${b.pickup ? 'bg-sage-soft' : 'bg-cream-deep line-through'}`}>รับเองที่ร้าน</span>
              <span className={`rounded-lg px-2 py-1 ${b.delivery ? 'bg-sage-soft' : 'bg-cream-deep line-through'}`}>จัดส่ง ฿{b.deliveryFee}{b.freeDeliveryMin > 0 && ` · ครบ ฿${b.freeDeliveryMin} ส่งฟรี`}</span>
            </div>
            {isOwner && <Btn tone="ghost" className="mt-3" onClick={() => setEdit({ b: { ...b }, isNew: false })}>แก้ไข</Btn>}
          </Card>
        ))}
      </div>
      {edit && (
        <Modal title={edit.isNew ? 'เพิ่มสาขา' : `แก้ไข ${edit.b.name}`} onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <Field label="ชื่อสาขา"><Input value={edit.b.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="ที่อยู่"><Input value={edit.b.address} onChange={(e) => set({ address: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="เวลาเปิด-ปิด"><Input value={edit.b.hours} onChange={(e) => set({ hours: e.target.value })} placeholder="07:00-18:00" /></Field>
              <Field label="ลำดับ"><Input type="number" value={edit.b.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) })} /></Field>
            </div>
            <div className="flex flex-wrap gap-5 rounded-2xl bg-white p-3">
              <Toggle on={edit.b.isOpen} onChange={(v) => set({ isOpen: v })} label="เปิดรับออเดอร์" />
              <Toggle on={edit.b.pickup} onChange={(v) => set({ pickup: v })} label="รับเองที่ร้าน" />
              <Toggle on={edit.b.delivery} onChange={(v) => set({ delivery: v })} label="จัดส่ง" />
            </div>
            {edit.b.delivery && (
              <div className="grid grid-cols-2 gap-2">
                <Field label="ค่าส่ง (บาท)"><Input type="number" min={0} value={edit.b.deliveryFee} onChange={(e) => set({ deliveryFee: Number(e.target.value) })} /></Field>
                <Field label="ส่งฟรีเมื่อครบ" hint="0 = ไม่มี"><Input type="number" min={0} value={edit.b.freeDeliveryMin} onChange={(e) => set({ freeDeliveryMin: Number(e.target.value) })} /></Field>
              </div>
            )}
            {err && <p className="text-sm text-red-700">{err}</p>}
            <div className="flex gap-2 pt-2">
              {!edit.isNew && !isDemo && <Btn tone="danger" onClick={() => remove(edit.b)}>ลบสาขา</Btn>}
              <Btn tone="clay" className="flex-1 py-3" onClick={save}>บันทึก</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
