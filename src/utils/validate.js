// Validasi konfigurasi toko. Fungsi murni (tanpa React) agar bisa diuji dan dipakai
// oleh halaman, tests/config.test.js, dan scripts/check-live.js.
import { normalizePhone } from './whatsapp.js'

// Hanya http/https. Menolak javascript:, data:, mailto:, dsb.
export function isHttpUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

// URL untuk <iframe>: wajib HTTPS dan hanya Google Maps (Bagikan > Sematkan peta).
// Mencegah iframe memuat situs lain bila salah tempel.
const MAPS_HOSTS = ['www.google.com', 'google.com', 'maps.google.com']
export function isGoogleMapsEmbedUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && MAPS_HOSTS.includes(u.hostname) && u.pathname.startsWith('/maps')
  } catch {
    return false
  }
}

// Koordinat desimal (Google Maps > klik kanan pada titik > angka pertama = lat, kedua = lng).
export function isValidCoords(c) {
  return (
    !!c &&
    typeof c.lat === 'number' && Number.isFinite(c.lat) && c.lat >= -90 && c.lat <= 90 &&
    typeof c.lng === 'number' && Number.isFinite(c.lng) && c.lng >= -180 && c.lng <= 180
  )
}

// Membangun URL embed Google Maps dari koordinat (tanpa API key). Mengembalikan '' bila koordinat belum valid.
export function buildMapsEmbedUrl(coords, zoom = 17) {
  if (!isValidCoords(coords)) return ''
  return `https://www.google.com/maps?q=${coords.lat},${coords.lng}&z=${zoom}&hl=id&output=embed`
}

export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value)
}

const filled = (v) => typeof v === 'string' && v.trim() !== ''
const PLACEHOLDER = /\((placeholder|dummy)\)/i

// ---------------------------------------------------------------------------
// 1) Kesalahan FORMAT: data yang diisi tetapi salah. Selalu harus nol (dicek oleh npm test).
//    Nilai kosong ('') dianggap "belum diisi", bukan salah format.
// ---------------------------------------------------------------------------
export function validateConfig({ store, about, products }) {
  const errors = []
  const err = (m) => errors.push(m)

  if (!filled(store.name)) err('storeConfig.name wajib diisi')
  if (!filled(store.tagline)) err('storeConfig.tagline wajib diisi')
  if (store.whatsappNumber !== '' && !normalizePhone(store.whatsappNumber)) {
    err(`storeConfig.whatsappNumber tidak valid: "${store.whatsappNumber}" (contoh benar: 0812-3456-7890)`)
  }

  if (!Array.isArray(about.story) || !about.story.every(filled)) err('aboutConfig.story harus berupa daftar paragraf tidak kosong')
  if (about.mapsUrl !== '' && !isHttpUrl(about.mapsUrl)) err('aboutConfig.mapsUrl harus URL http/https')
  if (about.mapsEmbedUrl !== '' && !isGoogleMapsEmbedUrl(about.mapsEmbedUrl)) {
    err('aboutConfig.mapsEmbedUrl harus URL HTTPS Google Maps (Bagikan > Sematkan peta, ambil isi src="...")')
  }
  if (about.mapsCoords && (about.mapsCoords.lat !== null || about.mapsCoords.lng !== null) && !isValidCoords(about.mapsCoords)) {
    err('aboutConfig.mapsCoords harus angka desimal: lat -90..90 dan lng -180..180 (mis. lat: -6.2, lng: 106.5)')
  }
  if (about.email !== '' && !isEmail(about.email)) err(`aboutConfig.email tidak valid: "${about.email}"`)
  for (const [key, url] of Object.entries(about.social)) {
    if (url !== '' && !isHttpUrl(url)) err(`aboutConfig.social.${key} harus URL lengkap (https://...)`)
  }
  const days = new Set()
  for (const h of about.hours) {
    if (!filled(h.day)) err('aboutConfig.hours: setiap baris butuh "day"')
    if (days.has(h.day)) err(`aboutConfig.hours: hari ganda "${h.day}"`)
    days.add(h.day)
    if (typeof h.time !== 'string') err(`aboutConfig.hours "${h.day}": "time" harus string`)
  }

  if (!Array.isArray(products) || products.length === 0) err('products.js: katalog tidak boleh kosong')
  const ids = new Set()
  for (const p of products) {
    const label = `produk "${p?.id ?? '?'}"`
    if (!filled(p.id)) err(`${label}: id wajib diisi`)
    if (ids.has(p.id)) err(`${label}: id ganda (id harus unik, dipakai keranjang)`)
    ids.add(p.id)
    if (!filled(p.name)) err(`${label}: nama wajib diisi`)
    if (p.price !== null && (!Number.isInteger(p.price) || p.price <= 0)) err(`${label}: harga harus null (hubungi untuk harga) atau bilangan bulat > 0 (tanpa titik/koma), mis. 150000`)
    if (!filled(p.category)) err(`${label}: kategori wajib diisi`)
    if (typeof p.featured !== 'boolean') err(`${label}: featured harus true/false`)
    if (p.image !== null && !(typeof p.image === 'string' && /^\/images\/[^\s]+\.(jpe?g|png|webp|avif)$/i.test(p.image) && !p.image.includes('..'))) {
      err(`${label}: image harus null atau path seperti "/images/products/nama.jpg"`)
    }
  }
  return errors
}

// ---------------------------------------------------------------------------
// 2) Kesiapan LIVE: apa yang masih placeholder/kosong. Dipakai `npm run check:live`.
//    required = wajib sebelum dipakai toko sungguhan; optional = boleh kosong.
// ---------------------------------------------------------------------------
export function findPlaceholders({ store, about, products }) {
  const required = []
  const optional = []

  if (!filled(store.name) || PLACEHOLDER.test(store.name)) required.push('Nama toko (storeConfig.name)')
  if (!filled(store.tagline) || PLACEHOLDER.test(store.tagline)) required.push('Tagline (storeConfig.tagline)')
  if (!normalizePhone(store.whatsappNumber)) required.push('Nomor WhatsApp (storeConfig.whatsappNumber) — tanpa ini checkout nonaktif')

  if (!about.story.some(filled) || about.story.some((p) => PLACEHOLDER.test(p))) required.push('Cerita/profil toko (aboutConfig.story)')
  if (!filled(about.address) || PLACEHOLDER.test(about.address)) required.push('Alamat lengkap (aboutConfig.address)')
  if (!isHttpUrl(about.mapsUrl)) required.push('Link Google Maps (aboutConfig.mapsUrl)')
  const emptyDays = about.hours.filter((h) => !filled(h.time)).map((h) => h.day)
  if (emptyDays.length) required.push(`Jam operasional belum lengkap: ${emptyDays.join(', ')} (tulis "Tutup" jika libur)`)

  const dummy = products.filter((p) => /^dummy-/i.test(p.id) || PLACEHOLDER.test(p.name))
  if (dummy.length) required.push(`${dummy.length} produk masih dummy (products.js)`)
  const noPhoto = products.filter((p) => !p.image)
  if (noPhoto.length) required.push(`${noPhoto.length} produk belum punya foto (products.js)`)

  if (products.some((p) => p.price === null)) optional.push('Harga produk (products.js) — saat ini "Hubungi untuk harga"')
  if (!isValidCoords(about.mapsCoords) && !isGoogleMapsEmbedUrl(about.mapsEmbedUrl)) optional.push('Peta tersemat (aboutConfig.mapsCoords: lat & lng)')
  if (!isEmail(about.email)) optional.push('Email (aboutConfig.email)')
  for (const [key, url] of Object.entries(about.social)) {
    if (!isHttpUrl(url)) optional.push(`Media sosial ${key} (aboutConfig.social.${key})`)
  }
  return { required, optional }
}
