import { Minus, Plus, Trash2 } from 'lucide-react'
import ImageSlot from './ImageSlot'
import { useCart } from '../context/CartContext'
import { MAX_NOTE_LENGTH, MAX_QUANTITY } from '../utils/cart'
import { formatPrice, formatPriceOrContact, hasPrice } from '../utils/formatPrice'

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart, updateNote } = useCart()
  const { id, name, price, image, quantity, note = '' } = item

  return (
    <li className="cart-item">
      <ImageSlot src={image} alt={name} className="cart-item__image" />
      <div className="cart-item__info">
        <h2 className="cart-item__name">{name}</h2>
        <p className="cart-item__price">{formatPriceOrContact(price)}</p>
      </div>
      <div className="qty" role="group" aria-label={`Jumlah ${name}`}>
        <button
          type="button"
          onClick={() => updateQuantity(id, quantity - 1)}
          disabled={quantity <= 1}
          aria-label={`Kurangi jumlah ${name}`}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <span className="qty__value" aria-live="polite">{quantity}</span>
        <button
          type="button"
          onClick={() => updateQuantity(id, quantity + 1)}
          disabled={quantity >= MAX_QUANTITY}
          aria-label={`Tambah jumlah ${name}`}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      {hasPrice(price) && (
        <p className="cart-item__subtotal" aria-label={`Subtotal ${name}`}>
          {formatPrice(price * quantity)}
        </p>
      )}
      <button
        type="button"
        className="cart-item__remove"
        onClick={() => removeFromCart(id)}
        aria-label={`Hapus ${name} dari keranjang`}
      >
        <Trash2 size={18} aria-hidden="true" />
      </button>
      <div className="cart-item__note">
        <label htmlFor={`note-${id}`}>Catatan kustom (opsional)</label>
        <textarea
          id={`note-${id}`}
          rows={2}
          maxLength={MAX_NOTE_LENGTH}
          value={note}
          onChange={(e) => updateNote(id, e.target.value)}
          placeholder="Contoh: tulisan papan &quot;Selamat Menikah Andi &amp; Sinta&quot;, dari: Keluarga Budi, warna dominan putih-biru"
        />
      </div>
    </li>
  )
}
