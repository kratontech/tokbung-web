import { formatPrice, CONTACT_FOR_PRICE } from './formatPrice.js'

// Ubah nomor ke format wa.me: hanya digit, awalan kode negara 62.
// Mengembalikan '' jika nomor tidak valid.
export function normalizePhone(input) {
  let digits = String(input ?? '').replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  else if (digits.startsWith('8')) digits = '62' + digits
  // Kesalahan umum: "+62 0812..." (angka 0 setelah kode negara). Buang agar nomor tidak salah.
  if (digits.startsWith('620')) digits = '62' + digits.slice(3)
  return /^62\d{8,13}$/.test(digits) ? digits : ''
}

// Catatan kustom (boleh multi-baris) ditulis rapi di bawah item.
function pushNote(lines, item) {
  const note = typeof item.note === 'string' ? item.note.trim() : ''
  if (note) lines.push(`   Catatan: ${note.replace(/\s*\n\s*/g, ' / ')}`)
}

export function buildOrderMessage(items) {
  const lines = ['Halo, saya ingin memesan produk berikut:', '']
  let total = 0
  let unpriced = false
  items.forEach((item, i) => {
    if (item.price === null) {
      unpriced = true
      lines.push(`${i + 1}. ${item.name}`, `   Jumlah: ${item.quantity}`, `   Harga: ${CONTACT_FOR_PRICE}`)
      pushNote(lines, item)
      lines.push('')
      return
    }
    const subtotal = item.price * item.quantity
    total += subtotal
    lines.push(
      `${i + 1}. ${item.name}`,
      `   Jumlah: ${item.quantity}`,
      `   Harga satuan: ${formatPrice(item.price)}`,
      `   Subtotal: ${formatPrice(subtotal)}`,
    )
    pushNote(lines, item)
    lines.push('')
  })
  if (!unpriced) lines.push(`Total: ${formatPrice(total)}`, '')
  else if (total > 0) lines.push(`Total (produk berharga): ${formatPrice(total)}`, 'Harga produk lain mohon diinformasikan.', '')
  else lines.push('Mohon informasikan harga dan total pesanan.', '')
  lines.push(
    'Mohon informasi lebih lanjut mengenai pesanan saya.',
    'Terima kasih.',
  )
  return lines.join('\n')
}

// Mengembalikan URL wa.me, atau null jika keranjang kosong / nomor belum valid.
export function buildWhatsAppUrl(items, phone) {
  const number = normalizePhone(phone)
  if (!number || !items.length) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(buildOrderMessage(items))}`
}
