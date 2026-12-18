import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { fromCategory } from '../lib/db'
import { useMenu } from '../menu'
import type { Category } from '../data'
import { useAdmin } from './AdminContext'
import { Btn, Card, Field, Input, Modal } from './ui'
import ToppingPicker from './ToppingPicker'

const blank: Category = { id: '', name: '', emoji: '☕', sortOrder: 99, defaultToppings: [] }

export default function CategoriesAdmin() {
  const { isDemo } = useAdmin()
  const { categories, products, reload } = useMenu()
  const [edit, setEdit] = useState<{ c: Category; isNew: boolean } | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const save = async () => {
    if (!edit) return
    const c = edit.c
    if (!c.id.trim() || !c.name.trim()) return setErr('ใส่รหัสและชื่อหมวด')
    const { error } = edit.isNew
      ? await supabase!.from('categories').insert(fromCategory(c))
      : await supabase!.from('categories').update(fromCategory(c)).eq('id', c.id)
    if (error) return setErr(error.message)
    setEdit(null); setErr(null); reload()
  }

  const remove = async (c: Category) => {
    if (products.some((p) => p.category === c.id)) return window.alert('ย้ายหรือลบเมนูในหมวดนี้ก่อน')
    if (!window.confirm(`ลบหมวด "${c.name}"?`)) return
    const { error } = await supabase!.from('categories').delete().eq('id', c.id)
    if (error) window.alert(error.message)
    reload()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="serif text-[28px] font-semibold">หมวดหมู่</h1>
        <Btn tone="clay" onClick={() => setEdit({ c: { ...blank }, isNew: true })}>+ เพิ่มหมวด</Btn>
      </div>
      <p className="mt-1 text-sm text-espresso-soft">ท็อปปิ้งตั้งต้นของหมวดจะใช้กับทุกเมนูในหมวด ยกเว้นเมนูที่ตั้งท็อปปิ้งเอง</p>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {categories.map((c) => (
          <Card key={c.id} className="flex items-center gap-3">
            <span className="text-3xl">{c.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name} <span className="text-xs font-normal text-espresso-soft">({products.filter((p) => p.category === c.id).length} เมนู · ลำดับ {c.sortOrder})</span></p>
              <p className="truncate text-xs text-espresso-soft">ท็อปปิ้ง: {c.defaultToppings.join(', ') || '—'}</p>
            </div>
            <Btn tone="ghost" onClick={() => setEdit({ c: { ...c }, isNew: false })}>แก้ไข</Btn>
            {!isDemo && <Btn tone="danger" onClick={() => remove(c)}>ลบ</Btn>}
          </Card>
        ))}
      </div>
      {edit && (
        <Modal title={edit.isNew ? 'เพิ่มหมวด' : `แก้ไข ${edit.c.name}`} onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <Field label="รหัสหมวด" hint="ภาษาอังกฤษ ไม่เว้นวรรค เช่น smoothie">
              <Input value={edit.c.id} disabled={!edit.isNew} onChange={(e) => setEdit({ ...edit, c: { ...edit.c, id: e.target.value.trim().toLowerCase() } })} />
            </Field>
            <div className="grid grid-cols-[1fr_80px_80px] gap-2">
              <Field label="ชื่อหมวด"><Input value={edit.c.name} onChange={(e) => setEdit({ ...edit, c: { ...edit.c, name: e.target.value } })} /></Field>
              <Field label="อีโมจิ"><Input value={edit.c.emoji} onChange={(e) => setEdit({ ...edit, c: { ...edit.c, emoji: e.target.value } })} /></Field>
              <Field label="ลำดับ"><Input type="number" value={edit.c.sortOrder} onChange={(e) => setEdit({ ...edit, c: { ...edit.c, sortOrder: Number(e.target.value) } })} /></Field>
            </div>
            <Field label="ท็อปปิ้งตั้งต้น">
              <ToppingPicker value={edit.c.defaultToppings} onChange={(v) => setEdit({ ...edit, c: { ...edit.c, defaultToppings: v } })} />
            </Field>
            {err && <p className="text-sm text-red-700">{err}</p>}
            <Btn tone="clay" className="w-full py-3" onClick={save}>บันทึก</Btn>
          </div>
        </Modal>
      )}
    </div>
  )
}
