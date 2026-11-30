import { useState } from 'react'
import { Link } from 'react-router-dom'
import ImageSlot from '../components/ImageSlot'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'
import { storeConfig } from '../config/store'
import { usePageTitle } from '../utils/usePageTitle'

const ALL = 'Semua'
const categories = [ALL, ...new Set(products.map((p) => p.category))]
const featured = products.filter((p) => p.featured)

const orderSteps = [
  { title: 'Pilih bunga', text: 'Jelajahi katalog dan tambahkan rangkaian favorit ke keranjang.' },
  { title: 'Cek keranjang', text: 'Atur jumlah pesanan dan lihat total belanja.' },
  { title: 'Kirim lewat WhatsApp', text: 'Rincian pesanan terisi otomatis. Tekan kirim di WhatsApp.' },
  { title: 'Tunggu konfirmasi', text: 'Admin toko membalas untuk memastikan pesanan dan pembayaran.' },
]

export default function Home() {
  usePageTitle()
  const [category, setCategory] = useState(ALL)
  const visible = category === ALL ? products : products.filter((p) => p.category === category)

  return (
    <>
      <section className="hero">
        <div className="hero__inner">
          <div className="hero__text">
            <h1>{storeConfig.tagline}</h1>
            <p>Bunga untuk Setiap Momen Spesial. Pilih rangkaian bunga, masukkan ke keranjang, lalu kirim pesanan langsung lewat WhatsApp.</p>
            <div className="hero__actions">
              <a className="btn btn--solid" href="#katalog">Lihat katalog</a>
              <Link className="btn btn--ghost" to="/tentang">Tentang kami</Link>
            </div>
          </div>
          <div className="hero__visual">
            <ImageSlot src="/images/banner-1400.webp" srcSet="/images/banner-600.webp 600w, /images/banner-800.webp 800w, /images/banner-1400.webp 1400w" sizes="(max-width: 1120px) 100vw, 1120px" alt="Banner Keysha Florist: papan bunga, buket, bunga salib, dan karangan duka cita" className="hero__image" eager width={1600} height={534} />
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section" aria-labelledby="unggulan">
          <h2 id="unggulan" className="section__title">Produk unggulan</h2>
          <div className="grid grid--featured">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} variant="featured" />
            ))}
          </div>
        </section>
      )}

      <section className="section section--tint" id="katalog" aria-labelledby="katalog-title">
        <div className="section__inner">
          <h2 id="katalog-title" className="section__title">Katalog bunga</h2>
          <div className="chips" role="group" aria-label="Filter kategori">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                className="chip"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid--catalog">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cara-pesan">
        <h2 id="cara-pesan" className="section__title">Cara memesan</h2>
        <ol className="steps">
          {orderSteps.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
