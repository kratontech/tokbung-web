import { useEffect, useRef, useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'
import ImageSlot from './ImageSlot'
import { useCart } from '../context/CartContext'
import { formatPriceOrContact } from '../utils/formatPrice'

export default function ProductCard({ product, variant = 'default' }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleAdd() {
    addToCart(product)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1600)
  }

  return (
    <article className={`product-card product-card--${variant}`}>
      <ImageSlot src={product.image} alt={product.name} className="product-card__image" />
      <div className="product-card__body">
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__price">{formatPriceOrContact(product.price)}</p>
        <button type="button" className="btn btn--outline" onClick={handleAdd}>
          {added ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
          <span aria-live="polite">{added ? 'Ditambahkan' : 'Tambah ke keranjang'}</span>
        </button>
      </div>
    </article>
  )
}
