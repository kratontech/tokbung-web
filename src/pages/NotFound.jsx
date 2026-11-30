import { Link } from 'react-router-dom'
import { usePageTitle } from '../utils/usePageTitle'

// Gaya memakai kelas .page dan .cart-empty yang sudah ada (tidak ada desain baru).
export default function NotFound() {
  usePageTitle('Halaman tidak ditemukan')
  return (
    <section className="page cart-empty">
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat yang Anda buka tidak tersedia. Kembali ke halaman utama untuk melihat katalog bunga.</p>
      <Link className="btn btn--solid" to="/">Kembali ke Home</Link>
    </section>
  )
}
