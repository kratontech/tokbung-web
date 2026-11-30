// Pemeriksa kesiapan go-live: `npm run check:live`
// Menampilkan data toko yang masih placeholder/kosong. Exit code 1 jika ada yang WAJIB.
// Bukan bagian dari `npm test` karena selama masa demo hasilnya memang "belum siap".
import { storeConfig, aboutConfig } from '../src/config/store.js'
import { products } from '../src/data/products.js'
import { findPlaceholders, validateConfig } from '../src/utils/validate.js'

const data = { store: storeConfig, about: aboutConfig, products }
const formatErrors = validateConfig(data)
const { required, optional } = findPlaceholders(data)

const list = (title, items, mark) => {
  console.log(`\n${title} (${items.length})`)
  items.forEach((i) => console.log(`  ${mark} ${i}`))
}

if (formatErrors.length) list('KESALAHAN FORMAT — perbaiki dulu', formatErrors, '✗')
if (required.length) list('WAJIB diisi sebelum dipakai toko sungguhan', required, '✗')
if (optional.length) list('OPSIONAL (boleh dikosongkan)', optional, '·')

const ok = !formatErrors.length && !required.length
console.log(ok ? '\n✓ Semua data wajib sudah terisi.' : '\n✗ BELUM SIAP LIVE — masih menggunakan placeholder/data kosong.')
console.log('Catatan: situs boleh diindeks Google secara default. Untuk staging, build dengan VITE_BLOCK_INDEXING=true.')
process.exit(ok ? 0 : 1)
