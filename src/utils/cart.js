// Logika murni keranjang (tanpa React) agar mudah diuji.
export const CART_STORAGE_KEY = 'florist-cart'
export const MAX_QUANTITY = 99
export const MAX_NOTE_LENGTH = 300

function isValidItem(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (item.price === null || (Number.isFinite(item.price) && item.price >= 0)) &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    (item.note === undefined || typeof item.note === 'string')
  )
}

// Keranjang memakai sessionStorage: tetap ada saat halaman di-refresh atau pindah halaman,
// tetapi tab baru (atau tab yang sudah ditutup lalu dibuka lagi) mulai dengan keranjang kosong.
// Diambil dengan aman: pada beberapa peramban (mode privasi ketat, cookie diblokir, iframe
// sandbox) sekadar membaca `window.sessionStorage` melempar error; tanpa penjagaan ini
// seluruh aplikasi gagal tampil. null = tidak tersedia.
export function getStorage() {
  try {
    // Hapus keranjang lama dari versi sebelumnya yang memakai localStorage (dibagi antartab).
    window.localStorage?.removeItem(CART_STORAGE_KEY)
  } catch {
    /* diabaikan */
  }
  try {
    return window.sessionStorage ?? null
  } catch {
    return null
  }
}

// Baca keranjang dari storage; data rusak/tidak valid diabaikan dengan aman.
export function loadCart(storage) {
  if (!storage) return []
  try {
    const parsed = JSON.parse(storage.getItem(CART_STORAGE_KEY))
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidItem).map((i) => ({
      ...i,
      quantity: Math.min(i.quantity, MAX_QUANTITY),
    }))
  } catch {
    return []
  }
}

export function saveCart(storage, items) {
  if (!storage) return
  try {
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // storage penuh/diblokir: keranjang tetap jalan di memori
  }
}

// Sinkronkan keranjang tersimpan dengan katalog saat ini. Nama, harga, dan foto
// selalu diambil dari katalog (bukan dari salinan lama di LocalStorage), dan item
// yang produknya sudah tidak ada dibuang. Mencegah harga/produk basi masuk ke pesan WhatsApp.
export function reconcileCart(items, catalog) {
  const byId = new Map(catalog.map((p) => [p.id, p]))
  return items.flatMap((item) => {
    const product = byId.get(item.id)
    if (!product) return []
    return [{ ...item, name: product.name, price: product.price, image: product.image ?? null }]
  })
}

export function addItem(items, product) {
  const existing = items.find((i) => i.id === product.id)
  if (existing) {
    return items.map((i) =>
      i.id === product.id
        ? { ...i, quantity: Math.min(i.quantity + 1, MAX_QUANTITY) }
        : i,
    )
  }
  return [
    ...items,
    {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image ?? null,
      note: '',
      quantity: 1,
    },
  ]
}

export function removeItem(items, id) {
  return items.filter((i) => i.id !== id)
}

// Kuantitas <= 0 atau bukan angka => item dihapus. Maksimum MAX_QUANTITY.
export function setQuantity(items, id, quantity) {
  const q = Math.floor(Number(quantity))
  if (!Number.isFinite(q) || q <= 0) return removeItem(items, id)
  return items.map((i) =>
    i.id === id ? { ...i, quantity: Math.min(q, MAX_QUANTITY) } : i,
  )
}

// Catatan kustom per produk (teks ucapan, nama pengirim, warna, dll).
export function setNote(items, id, note) {
  const text = String(note ?? '').slice(0, MAX_NOTE_LENGTH)
  return items.map((i) => (i.id === id ? { ...i, note: text } : i))
}

export const countItems = (items) => items.reduce((s, i) => s + i.quantity, 0)
// Item tanpa harga (price null) tidak ikut dijumlahkan.
export const sumPrice = (items) =>
  items.reduce((s, i) => s + (i.price === null ? 0 : i.price * i.quantity), 0)
export const hasUnpriced = (items) => items.some((i) => i.price === null)
