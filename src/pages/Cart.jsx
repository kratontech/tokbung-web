import { Link } from 'react-router-dom'
import { Flower2, MessageCircle } from 'lucide-react'
import CartItem from '../components/CartItem'
import { useCart } from '../context/CartContext'
import { storeConfig } from '../config/store'
import { formatPrice } from '../utils/formatPrice'
import { buildWhatsAppUrl } from '../utils/whatsapp'
import { usePageTitle } from '../utils/usePageTitle'

export default function Cart() {
  usePageTitle('Keranjang')
  const { items, totalItems, totalPrice, hasUnpriced } = useCart()
  const checkoutUrl = buildWhatsAppUrl(items, storeConfig.whatsappNumber)

  if (items.length === 0) {
    return (
      <section className="page cart-empty">
        <div className="cart-empty__icon">
          <Flower2 size={44} strokeWidth={1.25} aria-hidden="true" />
        </div>
        <h1>Keranjang masih kosong</h1>
        <p>Pilih rangkaian bunga favorit Anda di katalog, lalu kembali ke sini untuk memeriksa pesanan.</p>
        <Link className="btn btn--solid" to="/">Lihat katalog</Link>
      </section>
    )
  }

  return (
    <section className="page cart">
      <h1 className="cart__title">Keranjang</h1>
      <div className="cart__layout">
        <ul className="cart__list" aria-label="Produk di keranjang">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </ul>

        <aside className="summary" aria-labelledby="ringkasan">
          <h2 id="ringkasan">Ringkasan pesanan</h2>
          <dl className="summary__rows">
            <div>
              <dt>Jumlah item</dt>
              <dd>{totalItems}</dd>
            </div>
            <div className="summary__total">
              <dt>Total</dt>
              <dd>{totalPrice > 0 ? formatPrice(totalPrice) : 'Hubungi toko'}</dd>
            </div>
          </dl>
          {hasUnpriced && (
            <p className="summary__note">
              Harga menyesuaikan jenis bunga, ukuran, dan desain. Admin toko akan memberi tahu harga setelah Anda mengirim pesanan.
            </p>
          )}
          <p className="summary__note summary__note--info">
            Punya foto atau contoh desain? Kirim langsung di chat WhatsApp setelah pesan terkirim.
          </p>
          {checkoutUrl ? (
            <>
              <a
                className="btn btn--solid summary__checkout"
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={18} aria-hidden="true" />
                Checkout via WhatsApp
              </a>
              <p className="summary__note">
                Tombol ini hanya membuka WhatsApp dengan pesan yang sudah terisi.
                Pesanan baru terkirim setelah Anda menekan kirim di WhatsApp, lalu
                dikonfirmasi oleh admin toko.
              </p>
            </>
          ) : (
            <>
              <button type="button" className="btn btn--solid summary__checkout" disabled>
                <MessageCircle size={18} aria-hidden="true" />
                Checkout via WhatsApp
              </button>
              <p className="summary__note summary__note--warn" role="status">
                Nomor WhatsApp toko belum diatur, jadi checkout belum bisa digunakan.
              </p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}
