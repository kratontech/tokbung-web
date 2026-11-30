// Memeriksa data toko yang SEBENARNYA (src/config, src/data) dan validator-nya.
// Kegagalan di sini berarti ada data yang diisi dengan format salah.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { storeConfig, aboutConfig } from '../src/config/store.js'
import { products } from '../src/data/products.js'
import { validateConfig, findPlaceholders, isHttpUrl, isGoogleMapsEmbedUrl, isEmail, buildMapsEmbedUrl, isValidCoords } from '../src/utils/validate.js'

const real = { store: storeConfig, about: aboutConfig, products }

test('konfigurasi toko & katalog saat ini: format valid', () => {
  assert.deepEqual(validateConfig(real), [])
})

test('semua foto produk yang diisi benar-benar ada di folder public/', () => {
  for (const p of products.filter((x) => x.image)) {
    const file = fileURLToPath(new URL(`../public${p.image}`, import.meta.url))
    assert.ok(existsSync(file), `Foto "${p.image}" (produk ${p.id}) tidak ditemukan di public/`)
  }
})

test('validator URL', () => {
  assert.ok(isHttpUrl('https://instagram.com/akun'))
  for (const bad of ['', 'instagram.com/akun', 'javascript:alert(1)', 'data:text/html,x', 'ftp://x.com']) assert.ok(!isHttpUrl(bad), bad)
  assert.ok(isGoogleMapsEmbedUrl('https://www.google.com/maps/embed?pb=!1m18'))
  for (const bad of ['', 'http://www.google.com/maps/embed?pb=1', 'https://evil.example/maps/embed', 'https://www.google.com/search?q=x', 'javascript:alert(1)']) {
    assert.ok(!isGoogleMapsEmbedUrl(bad), bad)
  }
  assert.ok(isEmail('halo@toko.id'))
  for (const bad of ['', 'halo', 'halo@', 'a b@c.id', '<x>@c.id']) assert.ok(!isEmail(bad), bad)
})

test('validateConfig menangkap data salah', () => {
  const bad = {
    store: { ...storeConfig, name: '', whatsappNumber: '12345' },
    about: { ...aboutConfig, mapsUrl: 'bukan-url', mapsEmbedUrl: 'https://evil.example/x', email: 'x', social: { instagram: '@akun', facebook: '', tiktok: '' } },
    products: [
      { id: 'a', name: 'A', price: 150.5, category: 'K', featured: true, image: null },
      { id: 'a', name: '', price: 0, category: '', featured: 'ya', image: 'foto.jpg' },
    ],
  }
  const errors = validateConfig(bad).join('\n')
  for (const needle of ['storeConfig.name', 'whatsappNumber', 'mapsUrl', 'mapsEmbedUrl', 'email', 'social.instagram', 'id ganda', 'bilangan bulat', 'kategori wajib', 'featured', 'image harus']) {
    assert.match(errors, new RegExp(needle), `harus melaporkan: ${needle}`)
  }
  assert.match(validateConfig({ ...real, products: [] }).join(), /katalog tidak boleh kosong/)
})

test('findPlaceholders: data toko asli tidak punya data wajib tersisa', () => {
  const { required, optional } = findPlaceholders(real)
  assert.deepEqual(required, [])
  assert.ok(optional.some((o) => /Harga produk/.test(o)))
})

test('findPlaceholders: konfigurasi demo ditandai belum siap live', () => {
  const demo = {
    store: { name: 'Nama Toko (placeholder)', tagline: 'x (placeholder)', whatsappNumber: '' },
    about: { ...aboutConfig, story: ['x (placeholder)'], address: '', mapsUrl: '', hours: [{ day: 'Senin', time: '' }] },
    products: [{ id: 'dummy-1', name: 'Produk (dummy)', price: 1000, category: 'K', featured: true, image: null }],
  }
  const { required } = findPlaceholders(demo)
  assert.ok(required.length >= 6)
  assert.ok(required.some((r) => /WhatsApp/.test(r)))
  assert.ok(required.some((r) => /dummy/.test(r)))
})

test('findPlaceholders: konfigurasi lengkap dinyatakan siap (tanpa data wajib tersisa)', () => {
  const complete = {
    store: { name: 'Toko Uji', tagline: 'Slogan uji', whatsappNumber: '081234567890' },
    about: {
      story: ['Cerita uji.'], address: 'Jl. Uji No. 1', mapsUrl: 'https://maps.app.goo.gl/uji', mapsEmbedUrl: '', email: '',
      hours: [{ day: 'Senin – Minggu', time: '08.00 – 17.00' }], social: { instagram: '', facebook: '', tiktok: '' },
    },
    products: [{ id: 'mawar-1', name: 'Buket Uji', price: 100000, category: 'Buket', featured: true, image: '/images/products/uji.jpg' }],
  }
  const { required, optional } = findPlaceholders(complete)
  assert.deepEqual(required, [])
  assert.ok(optional.length > 0) // email/sosial/peta tersemat boleh kosong
})

test('buildMapsEmbedUrl: koordinat valid menghasilkan URL embed yang lolos validasi', () => {
  const url = buildMapsEmbedUrl({ lat: -6.2, lng: 106.5 })
  assert.ok(isGoogleMapsEmbedUrl(url), url)
  assert.ok(url.includes('q=-6.2,106.5'))
  assert.equal(buildMapsEmbedUrl({ lat: null, lng: null }), '')
  assert.ok(!isValidCoords({ lat: 91, lng: 0 }))
  assert.ok(!isValidCoords({ lat: '1', lng: 2 }))
})
