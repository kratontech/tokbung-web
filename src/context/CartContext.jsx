import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { products } from '../data/products'
import {
  addItem,
  countItems,
  hasUnpriced,
  getStorage,
  loadCart,
  reconcileCart,
  removeItem,
  saveCart,
  setNote,
  setQuantity,
  sumPrice,
} from '../utils/cart'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => reconcileCart(loadCart(getStorage()), products))

  useEffect(() => {
    saveCart(getStorage(), items)
  }, [items])

  const value = useMemo(
    () => ({
      items,
      totalItems: countItems(items),
      totalPrice: sumPrice(items),
      hasUnpriced: hasUnpriced(items),
      addToCart: (product) => setItems((prev) => addItem(prev, product)),
      removeFromCart: (id) => setItems((prev) => removeItem(prev, id)),
      updateQuantity: (id, qty) =>
        setItems((prev) => setQuantity(prev, id, qty)),
      updateNote: (id, note) => setItems((prev) => setNote(prev, id, note)),
      clearCart: () => setItems([]),
    }),
    [items],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart harus dipakai di dalam CartProvider')
  return ctx
}
