import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { storeConfig } from './src/config/store.js'

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Mengisi tag SEO di index.html dari src/config/store.js. Perlu dilakukan saat build
// karena crawler dan pratinjau tautan WhatsApp tidak menjalankan JavaScript.
//
// Indeksasi mesin pencari: DIIZINKAN secara default (data toko sudah asli). Untuk menahan
// indeksasi (mis. situs staging), build dengan VITE_BLOCK_INDEXING=true.
function seoPlugin() {
  return {
    name: 'store-seo',
    transformIndexHtml(html) {
      const name = escapeHtml(storeConfig.name)
      const description = escapeHtml(
        `Katalog bunga ${storeConfig.name}. Pilih rangkaian favorit dan pesan langsung lewat WhatsApp.`,
      )
      const robots =
        process.env.VITE_BLOCK_INDEXING === 'true'
          ? '<meta name="robots" content="noindex, nofollow" />'
          : ''
      return html
        .replaceAll('{{STORE_NAME}}', name)
        .replaceAll('{{STORE_DESCRIPTION}}', description)
        .replaceAll('{{ROBOTS_META}}', robots)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoPlugin()],
})
