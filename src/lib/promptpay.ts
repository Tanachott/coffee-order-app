// สร้างข้อความ QR พร้อมเพย์ (มาตรฐาน EMVCo / Thai QR Payment) พร้อมยอดเงิน
const f = (id: string, value: string) => id + String(value.length).padStart(2, '0') + value

function crc16(s: string) {
  let crc = 0xffff
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

/** ตัดขีด/ช่องว่าง แล้วตรวจว่าเป็นเบอร์มือถือ 10 หลัก, เลขบัตร/ผู้เสียภาษี 13 หลัก หรือ e-Wallet 15 หลัก */
export function normalizePromptPayId(id: string) {
  const digits = id.replace(/\D/g, '')
  if (/^0\d{9}$/.test(digits)) return { type: 'phone' as const, digits }
  if (/^\d{13}$/.test(digits)) return { type: 'id' as const, digits }
  if (/^\d{15}$/.test(digits)) return { type: 'ewallet' as const, digits }
  return null
}

export function promptPayPayload(id: string, amount?: number) {
  const n = normalizePromptPayId(id)
  if (!n) throw new Error('เลขพร้อมเพย์ไม่ถูกต้อง')
  const account =
    n.type === 'phone' ? f('01', ('0000000000000' + '66' + n.digits.slice(1)).slice(-13))
    : n.type === 'id' ? f('02', n.digits)
    : f('03', n.digits)
  const hasAmount = amount !== undefined && amount > 0
  const body =
    f('00', '01') +
    f('01', hasAmount ? '12' : '11') +
    f('29', f('00', 'A000000677010111') + account) +
    f('58', 'TH') +
    f('53', '764') +
    (hasAmount ? f('54', amount!.toFixed(2)) : '') +
    '6304'
  return body + crc16(body)
}
