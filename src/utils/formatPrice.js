export function formatPrice(value) {
  const n = Number.isFinite(value) ? Math.round(value) : 0
  return `Rp${n.toLocaleString('id-ID')}`
}

export const CONTACT_FOR_PRICE = 'Hubungi untuk harga'

// Harga null = belum ada harga tetap (menyesuaikan jenis, ukuran, dan desain).
export const hasPrice = (value) => Number.isFinite(value)
export const formatPriceOrContact = (value) => (hasPrice(value) ? formatPrice(value) : CONTACT_FOR_PRICE)
