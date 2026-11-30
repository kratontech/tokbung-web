import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// BrowserRouter tidak mereset scroll saat pindah halaman. Tanpa ini, membuka
// Tentang/Keranjang dari bagian bawah Home membuat halaman baru muncul di tengah.
// Dilewati untuk tombol back/forward (POP) dan tautan #anchor agar perilaku bawaan peramban tetap jalan.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const navType = useNavigationType()

  useEffect(() => {
    if (navType === 'POP' || hash) return
    // 'instant' agar tidak ikut animasi html { scroll-behavior: smooth }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash, navType])

  return null
}
