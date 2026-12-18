import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { fromProduct } from '../lib/db'
import { useMenu } from '../menu'
import type { Product } from '../data'
import Drink from '../components/Drink'
import { useAdmin } from './AdminContext'
import { Btn, Card, Field, Input, Modal, Toggle } from './ui'
import ToppingPicker from './ToppingPicker'

const blank = (category: string): Product => ({
  id: '', name: '', desc: '', price: 60, category, colors: ['#c9a27d', '#eadbc6'], imageUrl: null, hot: false, badge: null,
  toppings: null, hasSweetness: true, hasIce: true, soldOut: false, active: true, sortOrder: 99,
})

export default function ProductsAdmin() {
  const { isDemo, isOwner } = useAdmin()
  const { toppings } = useMenu()
  const { products, categories, reload } = useMenu()
  const [edit, setEdit] = useState<{ p: Product; isNew: boolean } | null>(null)
  const [q, setQ] = useState('')
  const [err, setErr] = useState<string | null>(null)

  const grouped = useMemo(
    () => categories.map((c) => ({ c, items: products.filter((p) => p.category === c.id && p.name.toLowerCase().includes(q.toLowerCase())) })),
    [categories, products, q],
  )

  // ตั้งของหมดผ่านฟังก์ชันเฉพาะ (พนักงานใช้ได้ แต่แก้ช่องอื่นไม่ได้)
  const setSoldOut = async (p: Product, soldOut: boolean) => {
    const { error } = await supabase!.rpc('set_product_sold_out', { p_id: p.id, p_sold_out: soldOut })
    if (error) window.alert(error.message)
    reload()
  }
  const setToppingActive = async (id: string, active: boolean) => {
    const { error } = await supabase!.rpc('set_topping_active', { p_id: id, p_active: active })
    if (error) window.alert(error.message)
    reload()
  }

  const save = async () => {
    if (!edit) return
    const p = edit.p
    if (!p.name.trim()) return setErr('ใส่ชื่อเมนู')
    if (!(p.price >= 0)) return setErr('ราคาไม่ถูกต้อง')
    const row = fromProduct(p)
    const { error } = edit.isNew
      ? await supabase!.from('products').insert({ ...row, id: p.id.trim() || undefined })
      : await supabase!.from('products').update(row).eq('id', p.id)
    if (error) return setErr(error.message)
    setEdit(null); setErr(null); reload()
  }

  const remove = async (p: Product) => {
    if (!window.confirm(`ลบเมนู "${p.name}" ถาวร? (ถ้าแค่หยุดขายชั่วคราว ให้ปิด "แสดงในร้าน" แทน)`)) return
    const { error } = await supabase!.from('products').delete().eq('id', p.id)
    if (error) window.alert(error.message)
    setEdit(null); reload()
  }

  const set = (change: Partial<Product>) => edit && setEdit({ ...edit, p: { ...edit.p, ...change } })

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="serif text-[28px] font-semibold">เมนู / ของหมด</h1>
          {!isOwner && <p className="text-sm text-espresso-soft">กดสวิตช์เมื่อเมนูหรือท็อปปิ้งหมด ลูกค้าจะสั่งไม่ได้ทันที</p>}
        </div>
        <div className="flex gap-2">
          <Input placeholder="ค้นหาเมนู" value={q} onChange={(e) => setQ(e.target.value)} className="w-48" />
          {isOwner && <Btn tone="clay" onClick={() => setEdit({ p: blank(categories[0]?.id ?? ''), isNew: true })}>+ เพิ่มเมนู</Btn>}
        </div>
      </div>

      {grouped.map(({ c, items }) => items.length > 0 && (
        <section key={c.id} className="mt-6">
          <h2 className="mb-2 font-semibold">{c.emoji} {c.name}</h2>
          <div className="space-y-2">
            {items.map((p) => (
              <Card key={p.id} className={`flex flex-wrap items-center gap-3 py-3 ${p.active ? '' : 'opacity-60'}`}>
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-cream-deep"><Drink product={p} className="h-10 w-10" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.name} {!p.active && <span className="text-xs text-espresso-soft">(ซ่อนอยู่)</span>}</p>
                  <p className="text-sm text-clay">฿{p.price}</p>
                </div>
                <Toggle on={!p.soldOut} onChange={(v) => setSoldOut(p, !v)} label={p.soldOut ? 'หมด' : 'มีขาย'} />
                {isOwner && <Btn tone="ghost" onClick={() => setEdit({ p: { ...p }, isNew: false })}>แก้ไข</Btn>}
              </Card>
            ))}
          </div>
        </section>
      ))}

      {!isOwner && (
        <section className="mt-8">
          <h2 className="mb-2 font-semibold">ท็อปปิ้ง</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {toppings.map((t) => (
              <Card key={t.id} className="flex items-center justify-between py-3">
                <span>{t.name}</span>
                <Toggle on={t.active} onChange={(v) => setToppingActive(t.id, v)} label={t.active ? 'มี' : 'หมด'} />
              </Card>
            ))}
          </div>
        </section>
      )}
      {edit && (
        <Modal title={edit.isNew ? 'เพิ่มเมนู' : `แก้ไข ${edit.p.name}`} onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <div className="grid grid-cols-[1fr_110px] gap-2">
              <Field label="ชื่อเมนู"><Input value={edit.p.name} onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="ราคา (บาท)"><Input type="number" min={0} value={edit.p.price} onChange={(e) => set({ price: Number(e.target.value) })} /></Field>
            </div>
            <Field label="คำอธิบาย"><Input value={edit.p.desc} onChange={(e) => set({ desc: e.target.value })} /></Field>
            <div className="grid grid-cols-3 gap-2">
              <Field label="หมวด">
                <select value={edit.p.category} onChange={(e) => set({ category: e.target.value })} className="h-10 w-full rounded-xl border border-sand bg-white px-2">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                </select>
              </Field>
              <Field label="ป้าย" hint="เช่น ใหม่"><Input value={edit.p.badge ?? ''} onChange={(e) => set({ badge: e.target.value })} /></Field>
              <Field label="ลำดับ"><Input type="number" value={edit.p.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) })} /></Field>
            </div>
            <Field label="ลิงก์รูปสินค้า" hint="ไม่ใส่ = ใช้รูปแก้วตามสี">
              <Input value={edit.p.imageUrl ?? ''} placeholder="https://..." onChange={(e) => set({ imageUrl: e.target.value })} />
            </Field>
            {!edit.p.imageUrl && (
              <div className="flex items-center gap-3">
                <Drink product={edit.p} className="h-16 w-16" />
                <label className="text-sm">สีล่าง <input type="color" value={edit.p.colors[0]} onChange={(e) => set({ colors: [e.target.value, edit.p.colors[1]] })} /></label>
                <label className="text-sm">สีบน <input type="color" value={edit.p.colors[1]} onChange={(e) => set({ colors: [edit.p.colors[0], e.target.value] })} /></label>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-3">
              <Toggle on={edit.p.hasSweetness} onChange={(v) => set({ hasSweetness: v })} label="เลือกความหวานได้" />
              <Toggle on={edit.p.hasIce} onChange={(v) => set({ hasIce: v })} label="เลือกน้ำแข็งได้" />
              <Toggle on={edit.p.hot} onChange={(v) => set({ hot: v })} label="เมนูร้อน" />
              <Toggle on={!edit.p.soldOut} onChange={(v) => set({ soldOut: !v })} label="มีขาย (ไม่หมด)" />
              <Toggle on={edit.p.active} onChange={(v) => set({ active: v })} label="แสดงในร้าน" />
            </div>

            <Field label="ท็อปปิ้ง">
              <div className="mb-2"><Toggle on={edit.p.toppings === null || edit.p.toppings === undefined} onChange={(v) => set({ toppings: v ? null : categories.find((c) => c.id === edit.p.category)?.defaultToppings ?? [] })} label="ใช้ท็อปปิ้งตั้งต้นของหมวด" /></div>
              {edit.p.toppings != null && <ToppingPicker value={edit.p.toppings} onChange={(v) => set({ toppings: v })} />}
            </Field>

            {err && <p className="text-sm text-red-700">{err}</p>}
            <div className="flex gap-2 pt-2">
              {!isDemo && !edit.isNew && <Btn tone="danger" onClick={() => remove(edit.p)}>ลบเมนู</Btn>}
              <Btn tone="clay" className="flex-1 py-3" onClick={save}>บันทึก</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
