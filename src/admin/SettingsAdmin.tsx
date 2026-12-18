import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { supabase } from '../lib/supabase'
import { useMenu } from '../menu'
import { normalizePromptPayId, promptPayPayload } from '../lib/promptpay'
import { useAdmin } from './AdminContext'
import { Btn, Card, Field, Input } from './ui'

/** ตั้งค่าร้าน (เจ้าของร้าน): เลขพร้อมเพย์สำหรับสร้าง QR ยอดตรง */
export default function SettingsAdmin() {
  const { settings, reload } = useMenu()
  const { isDemo } = useAdmin()
  const [ppId, setPpId] = useState(settings.promptpayId)
  const [ppName, setPpName] = useState(settings.promptpayName)
  const [msg, setMsg] = useState<string | null>(null)
  const [qr, setQr] = useState<string | null>(null)
  const valid = normalizePromptPayId(ppId)

  useEffect(() => { setPpId(settings.promptpayId); setPpName(settings.promptpayName) }, [settings])
  useEffect(() => {
    if (!valid) { setQr(null); return }
    QRCode.toDataURL(promptPayPayload(ppId, 1), { margin: 1, width: 320 }).then(setQr).catch(() => setQr(null))
  }, [ppId, valid])

  const save = async () => {
    if (!valid) return setMsg('เลขพร้อมเพย์ต้องเป็นเบอร์มือถือ 10 หลัก หรือเลขบัตรประชาชน/ผู้เสียภาษี 13 หลัก')
    const { error } = await supabase!.from('shop_settings')
      .update({ promptpay_id: valid.digits, promptpay_name: ppName.trim() }).eq('id', 1)
    setMsg(error ? error.message : 'บันทึกแล้ว')
    if (!error) reload()
  }

  return (
    <div className="max-w-2xl">
      <h1 className="serif text-[28px] font-semibold">ตั้งค่าร้าน</h1>
      <p className="text-sm text-espresso-soft">ลูกค้าที่เลือก "QR พร้อมเพย์" จะได้ QR ที่ใส่ยอดของออเดอร์ให้อัตโนมัติ แล้วแนบสลิปให้ระบบตรวจ</p>
      <Card className="mt-6 space-y-4">
        <Field label="เลขพร้อมเพย์" hint="(เบอร์มือถือ / เลขบัตรประชาชน / เลขผู้เสียภาษี)">
          <Input value={ppId} onChange={(e) => setPpId(e.target.value)} inputMode="numeric" placeholder="08x-xxx-xxxx" disabled={isDemo} />
        </Field>
        <Field label="ชื่อบัญชีที่ลูกค้าเห็น">
          <Input value={ppName} onChange={(e) => setPpName(e.target.value)} placeholder="เช่น บจก. เมลโลว์ โรสต์" disabled={isDemo} />
        </Field>
        {isDemo && <p className="rounded-xl bg-clay-soft p-3 text-sm text-clay-dark">บัญชีเดโมแก้เลขพร้อมเพย์ไม่ได้ (กันคนใส่เลขตัวเองให้คนอื่นโอนเข้า)</p>}
        {qr && (
          <div className="flex items-center gap-4">
            <img src={qr} alt="QR ทดสอบ 1 บาท" className="w-28 rounded-xl border border-sand p-1" />
            <p className="text-sm text-espresso-soft">QR ทดสอบยอด ฿1: ลองสแกนด้วยแอปธนาคาร ต้องขึ้นชื่อบัญชีของร้าน (ยังไม่ต้องกดโอน)</p>
          </div>
        )}
        {msg && <p className="text-sm">{msg}</p>}
        <Btn tone="clay" onClick={save} disabled={isDemo}>บันทึก</Btn>
      </Card>
      <Card className="mt-4 text-sm text-espresso-soft">
        <p className="font-medium text-espresso">การตรวจสลิปอัตโนมัติ</p>
        <p className="mt-1">ระบบส่งสลิปให้ EasySlip ตรวจว่ายอดตรง โอนเข้าบัญชีร้าน และไม่ใช่สลิปที่เคยใช้แล้ว ถ้าผ่านจะขึ้น "ชำระแล้ว" เอง ถ้าไม่แน่ใจจะขึ้น "รอตรวจสลิป" ให้พนักงานกดยืนยันเองที่หน้าออเดอร์</p>
        <p className="mt-1">คีย์ EasySlip ตั้งใน Supabase → Edge Functions → Secrets (ชื่อ EASYSLIP_API_KEY) ไม่ได้อยู่ในหน้าเว็บ</p>
      </Card>
    </div>
  )
}
