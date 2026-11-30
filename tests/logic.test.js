import test from 'node:test'
import assert from 'node:assert/strict'
import { formatPrice } from '../src/utils/formatPrice.js'
import { normalizePhone, buildOrderMessage, buildWhatsAppUrl } from '../src/utils/whatsapp.js'
import * as c from '../src/utils/cart.js'

const mem = (v) => ({ getItem: () => v, setItem() {} })
const p1 = { id: 'a', name: 'Rose Bouquet', price: 150000 }
const p2 = { id: 'b', name: 'Lily Bouquet', price: 100000 }

test('formatPrice', () => {
  assert.equal(formatPrice(150000), 'Rp150.000')
  assert.equal(formatPrice(NaN), 'Rp0')
})
test('normalizePhone', () => {
  assert.equal(normalizePhone('0812-3456-7890'), '6281234567890')
  assert.equal(normalizePhone('+62 812 3456 7890'), '6281234567890')
  assert.equal(normalizePhone('6281234567890'), '6281234567890')
  assert.equal(normalizePhone(''), '')
  assert.equal(normalizePhone('123'), '')
})
test('cart add/qty/remove/total', () => {
  let items = c.addItem([], p1)
  items = c.addItem(items, p1)
  items = c.addItem(items, p2)
  assert.equal(c.countItems(items), 3)
  assert.equal(c.sumPrice(items), 400000)
  items = c.setQuantity(items, 'b', 2)
  assert.equal(c.sumPrice(items), 500000)
  items = c.setQuantity(items, 'b', 0)
  assert.equal(items.length, 1)
  assert.equal(c.setQuantity(items, 'a', 'abc').length, 0)
  assert.equal(c.setQuantity(c.addItem([], p1), 'a', 5000)[0].quantity, 99)
  assert.equal(c.removeItem(items, 'a').length, 0)
})
test('loadCart tahan data rusak', () => {
  assert.deepEqual(c.loadCart(mem('{rusak')), [])
  assert.deepEqual(c.loadCart(mem('{"a":1}')), [])
  assert.deepEqual(c.loadCart(mem(null)), [])
  const good = { id: 'a', name: 'x', price: 1, quantity: 2 }
  const bad = [{ id: 1 }, { ...good, quantity: -1 }, { ...good, price: 'x' }, { ...good, quantity: 1.5 }]
  assert.deepEqual(c.loadCart(mem(JSON.stringify([good, ...bad]))), [good])
})
test('pesan & URL WhatsApp', () => {
  const items = [{ ...p1, quantity: 1 }, { ...p2, quantity: 2 }]
  const msg = buildOrderMessage(items)
  assert.match(msg, /1\. Rose Bouquet/)
  assert.match(msg, /Subtotal: Rp200\.000/)
  assert.match(msg, /Total: Rp350\.000/)
  const url = buildWhatsAppUrl(items, '081234567890')
  assert.ok(url.startsWith('https://wa.me/6281234567890?text='))
  assert.ok(!/\s/.test(url))
  assert.equal(decodeURIComponent(url.split('text=')[1]), msg)
  assert.equal(buildWhatsAppUrl(items, ''), null)
  assert.equal(buildWhatsAppUrl([], '081234567890'), null)
})

test('checkout: satu produk, qty 1', () => {
  const url = buildWhatsAppUrl([{ ...p1, quantity: 1 }], '+62 812-3456-7890')
  const msg = decodeURIComponent(url.split('text=')[1])
  assert.equal(msg, [
    'Halo, saya ingin memesan produk berikut:', '',
    '1. Rose Bouquet', '   Jumlah: 1', '   Harga satuan: Rp150.000', '   Subtotal: Rp150.000', '',
    'Total: Rp150.000', '',
    'Mohon informasi lebih lanjut mengenai pesanan saya.', 'Terima kasih.',
  ].join('\n'))
  assert.ok(url.startsWith('https://wa.me/6281234567890?text='))
})
test('checkout: karakter khusus tidak merusak URL', () => {
  const items = [{ id: 'x', name: 'Buket "Mawar" & Lily #1 100%', price: 99000, quantity: 3 }]
  const url = buildWhatsAppUrl(items, '6281234567890')
  const query = url.split('?')[1]
  assert.equal(query.split('&').length, 1) // '&' di nama produk ter-encode
  assert.ok(!/[\s#"]/.test(url))
  assert.match(decodeURIComponent(url.split('text=')[1]), /Buket "Mawar" & Lily #1 100%/)
  assert.match(decodeURIComponent(url.split('text=')[1]), /Subtotal: Rp297\.000/)
})
test('checkout: nomor tidak valid / kosong menghasilkan null', () => {
  const items = [{ ...p1, quantity: 1 }]
  for (const bad of ['', '   ', 'abc', '12345', undefined, null]) assert.equal(buildWhatsAppUrl(items, bad), null)
})

// ---------- Hasil audit Tahap 9.5 ----------
test('normalizePhone: angka 0 setelah kode negara dibuang ("+62 0812...")', () => {
  assert.equal(normalizePhone('+62 0812-3456-7890'), '6281234567890')
  assert.equal(normalizePhone('620812345678'), '62812345678')
  assert.equal(normalizePhone('0062 812 3456 7890'), '6281234567890')
  assert.equal(normalizePhone('+60123456789'), '') // bukan nomor Indonesia
})

test('getStorage: pakai sessionStorage, aman saat diblokir atau tidak ada', () => {
  assert.equal(c.getStorage(), null) // Node: tidak ada window
  globalThis.window = { get sessionStorage() { throw new Error('SecurityError') } }
  assert.equal(c.getStorage(), null)
  const fake = { getItem() {}, setItem() {} }
  const removed = []
  globalThis.window = { sessionStorage: fake, localStorage: { removeItem: (k) => removed.push(k) } }
  assert.equal(c.getStorage(), fake)
  assert.deepEqual(removed, [c.CART_STORAGE_KEY]) // keranjang localStorage lama dibersihkan
  delete globalThis.window
  assert.deepEqual(c.loadCart(null), [])
  assert.doesNotThrow(() => c.saveCart(null, []))
})

test('reconcileCart: harga/nama dari katalog terbaru, produk yang hilang dibuang', () => {
  const catalog = [{ id: 'a', name: 'Nama Baru', price: 175000, image: '/images/products/a.jpg' }]
  const stored = [
    { id: 'a', name: 'Nama Lama', price: 1000, image: null, quantity: 2 },
    { id: 'sudah-dihapus', name: 'X', price: 5, image: null, quantity: 1 },
  ]
  assert.deepEqual(c.reconcileCart(stored, catalog), [
    { id: 'a', name: 'Nama Baru', price: 175000, image: '/images/products/a.jpg', quantity: 2 },
  ])
  assert.deepEqual(c.reconcileCart([], catalog), [])
})

test('produk tanpa harga (null): keranjang & pesan WhatsApp', () => {
  const free = { id: 'x', name: 'Buket Custom', price: null }
  let items = c.addItem(c.addItem([], free), p1)
  assert.equal(c.sumPrice(items), 150000)
  assert.ok(c.hasUnpriced(items))
  assert.deepEqual(c.loadCart(mem(JSON.stringify([{ ...free, quantity: 1 }]))).map((i) => i.price), [null])
  const only = buildOrderMessage([{ ...free, quantity: 2 }])
  assert.match(only, /Harga: Hubungi untuk harga/)
  assert.ok(!/Rp/.test(only))
  const mixed = buildOrderMessage(items.map((i) => ({ ...i, quantity: 1 })))
  assert.match(mixed, /Total \(produk berharga\): Rp150\.000/)
})

test('catatan kustom: disimpan, dipotong, dan masuk pesan WhatsApp', () => {
  let items = c.addItem([], p1)
  assert.equal(items[0].note, '')
  items = c.setNote(items, 'a', 'Selamat Menikah Andi & Sinta\nDari: Budi')
  assert.equal(c.setNote(items, 'a', 'x'.repeat(999))[0].note.length, c.MAX_NOTE_LENGTH)
  const msg = buildOrderMessage(items)
  assert.match(msg, /Catatan: Selamat Menikah Andi & Sinta \/ Dari: Budi/)
  assert.ok(!/Catatan/.test(buildOrderMessage(c.addItem([], p1))))
  assert.equal(c.loadCart(mem(JSON.stringify([{ ...items[0], note: 5 }]))).length, 0)
})
