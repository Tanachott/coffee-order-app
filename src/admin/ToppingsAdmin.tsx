import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { fromTopping } from '../lib/db'
import { useMenu } from '../menu'
import type { Topping } from '../data'
import { useAdmin } from './AdminContext'
import { Btn, Card, Input, Toggle } from './ui'

export default function ToppingsAdmin() {
  const { isDemo } = useAdmin()
  const { toppings, reload } = useMenu()
  const [draft, setDraft] = useState<Topping>({ id: '', name: '', price: 10, active: true, sortOrder: 99 })

  const update = async (t: Topping, patch: Partial<Topping>) => {
    const { error } = await supabase!.from('toppings').update(fromTopping({ ...t, ...patch })).eq('id', t.id)
    if (error) window.alert(error.message)
    reload()
  }
  const add = async () => {
    if (!draft.id || !draft.name) return window.alert('ใส่รหัสและชื่อท็อปปิ้ง')
    const { error } = await supabase!.from('toppings').insert(fromTopping(draft))
    if (error) return window.alert(error.message)
    setDraft({ id: '', name: '', price: 10, active: true, sortOrder: 99 }); reload()
  }
  const remove = async (t: Topping) => {
    if (!window.confirm(`ลบ "${t.name}"? (ถ้าแค่ของหมดชั่วคราว ให้ปิดสวิตช์แทน)`)) return
    const { error } = await supabase!.from('toppings').delete().eq('id', t.id)
    if (error) window.alert(error.message)
    reload()
  }

  return (
    <div>
      <h1 className="serif text-[28px] font-semibold">ท็อปปิ้ง / ตัวเลือกเสริม</h1>
      <p className="mt-1 text-sm text-espresso-soft">ปิดสวิตช์ = ท็อปปิ้งนั้นหมด ลูกค้าจะไม่เห็น · เลือกว่าเมนูไหนมีท็อปปิ้งอะไรได้ในหน้า "หมวดหมู่" และ "เมนู"</p>
      <Card className="mt-6 grid grid-cols-[1fr_1.5fr_90px_auto] items-center gap-2">
        <Input placeholder="รหัส เช่น boba" value={draft.id} onChange={(e) => setDraft({ ...draft, id: e.target.value.trim().toLowerCase() })} />
        <Input placeholder="ชื่อท็อปปิ้ง" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <Input type="number" min={0} placeholder="ราคา" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
        <Btn tone="clay" onClick={add}>เพิ่ม</Btn>
      </Card>
      <div className="mt-4 space-y-2">
        {toppings.map((t) => (
          <Card key={t.id} className="grid grid-cols-[1.5fr_90px_auto_auto] items-center gap-3 py-3">
            <div>
              <Input defaultValue={t.name} onBlur={(e) => e.target.value !== t.name && update(t, { name: e.target.value })} />
              <p className="mt-1 text-xs text-espresso-soft">รหัส: {t.id}</p>
            </div>
            <Input type="number" min={0} defaultValue={t.price} onBlur={(e) => Number(e.target.value) !== t.price && update(t, { price: Number(e.target.value) })} />
            <Toggle on={t.active} onChange={(v) => update(t, { active: v })} label={t.active ? 'มี' : 'หมด'} />
            {!isDemo && <Btn tone="danger" onClick={() => remove(t)}>ลบ</Btn>}
          </Card>
        ))}
      </div>
    </div>
  )
}
