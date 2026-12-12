import { paymentLabel } from '../data'
import { SHOP_NAME } from '../data'
import { statusLabel, type Order } from '../lib/db'

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

// พิมพ์ใบออเดอร์ขนาดกระดาษใบเสร็จ 80mm (เปิดหน้าต่างใหม่แล้วสั่งพิมพ์)
export function printTicket(o: Order) {
  const w = window.open('', '_blank', 'width=380,height=640')
  if (!w) return window.alert('เบราว์เซอร์บล็อกหน้าต่างพิมพ์ กรุณาอนุญาต pop-up')
  const rows = o.items.map((it) => {
    const opts = [it.sweetness, it.ice, ...it.toppings.map((t) => t.name)].filter(Boolean).join(' · ')
    return `<tr><td>${it.qty}×</td><td><b>${esc(it.name)}</b>${opts ? `<br><small>${esc(opts)}</small>` : ''}${it.note ? `<br><small>📝 ${esc(it.note)}</small>` : ''}</td><td class="r">${(it.unit_price * it.qty).toFixed(0)}</td></tr>`
  }).join('')
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>ออเดอร์ #${o.order_no}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm }
    body { font-family: system-ui, sans-serif; width: 72mm; margin: 0 auto; font-size: 13px; color: #000 }
    h1 { font-size: 16px; text-align: center; margin: 0 } h2 { font-size: 26px; text-align: center; margin: 6px 0 }
    .c { text-align: center } .r { text-align: right } table { width: 100%; border-collapse: collapse }
    td { vertical-align: top; padding: 3px 0 } hr { border: 0; border-top: 1px dashed #000 } small { color: #333 }
  </style></head><body>
  <h1>${esc(SHOP_NAME)}</h1><p class="c">${esc(o.store ?? '')}</p>
  <h2>#${o.order_no}</h2>
  <p class="c">${o.mode === 'pickup' ? 'รับเองที่ร้าน' : 'จัดส่ง'} · ${esc(o.customer_name ?? '')} ${o.phone ? '· ' + esc(o.phone) : ''}<br>
  ${new Date(o.created_at).toLocaleString('th-TH')}</p>
  ${o.address ? `<p>📍 ${esc(o.address)}</p>` : ''}
  <hr><table>${rows}</table><hr>
  <table>
    <tr><td>ยอดรวม</td><td class="r">${o.subtotal.toFixed(2)}</td></tr>
    ${o.discount ? `<tr><td>ส่วนลด ${esc(o.promo_code ?? '')}</td><td class="r">-${o.discount.toFixed(2)}</td></tr>` : ''}
    ${o.delivery_fee ? `<tr><td>ค่าส่ง</td><td class="r">${o.delivery_fee.toFixed(2)}</td></tr>` : ''}
    <tr><td><b>ยอดชำระ</b></td><td class="r"><b>${o.total.toFixed(2)}</b></td></tr>
    <tr><td>ชำระด้วย</td><td class="r">${o.payment_method ? paymentLabel[o.payment_method] : '-'}</td></tr>
    <tr><td>สถานะ</td><td class="r">${statusLabel[o.status]}</td></tr>
  </table><hr><p class="c">ขอบคุณค่ะ / Thank you</p>
  <script>window.onload = () => { window.print() }</script></body></html>`)
  w.document.close()
}

// ส่งออก CSV (เปิดใน Excel ได้ ภาษาไทยไม่เพี้ยน)
export function downloadCsv(filename: string, header: string[], rows: (string | number | null | undefined)[][]) {
  const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = '﻿' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}
