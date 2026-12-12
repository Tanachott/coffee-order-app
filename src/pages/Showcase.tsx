import { SHOP_NAME } from '../data'
import { isLive } from '../lib/supabase'

// หน้าโชว์ผลงาน: มือถือลูกค้า + จอผู้จัดการ ในหน้าเดียว (ใช้แคปภาพ/อัดคลิป)
export default function Showcase() {
  return (
    <div className="min-h-full bg-espresso px-6 py-8 text-cream">
      <header className="mx-auto max-w-[1400px]">
        <p className="text-sm text-cream/60">ตัวอย่างผลงาน · ระบบสั่งเครื่องดื่มออนไลน์ + หลังร้าน</p>
        <h1 className="text-3xl font-semibold">{SHOP_NAME}</h1>
        <p className="mt-1 text-sm text-cream/70">
          ลองสั่งจากมือถือด้านซ้าย แล้วดูออเดอร์เด้งขึ้นจอผู้จัดการด้านขวาแบบเรียลไทม์
          {!isLive && ' (ยังไม่ได้เชื่อมฐานข้อมูล: ออเดอร์จะไม่ขึ้นจอผู้จัดการ)'}
        </p>
      </header>
      <div className="mx-auto mt-6 flex max-w-[1400px] flex-col items-center gap-8 lg:flex-row lg:items-start">
        <figure className="shrink-0">
          <div className="rounded-[48px] bg-black p-3 shadow-2xl ring-1 ring-white/10">
            <iframe title="หน้าลูกค้า" src="./#/menu" className="h-[780px] w-[375px] rounded-[38px] bg-cream" />
          </div>
          <figcaption className="mt-3 text-center text-sm text-cream/60">หน้าลูกค้า (มือถือ)</figcaption>
        </figure>
        <figure className="w-full min-w-0 flex-1">
          <div className="overflow-hidden rounded-2xl bg-black shadow-2xl ring-1 ring-white/10">
            <div className="flex gap-1.5 px-4 py-3"><span className="h-3 w-3 rounded-full bg-[#ff5f57]" /><span className="h-3 w-3 rounded-full bg-[#febc2e]" /><span className="h-3 w-3 rounded-full bg-[#28c840]" /></div>
            <iframe title="หน้าผู้จัดการ" src="./#/admin?demo=owner" className="h-[760px] w-full bg-cream" />
          </div>
          <figcaption className="mt-3 text-center text-sm text-cream/60">หน้าผู้จัดการร้าน (เข้าด้วยบัญชีเดโม)</figcaption>
        </figure>
      </div>
    </div>
  )
}
