import { NavLink } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { storeConfig } from '../config/store'

export default function Navbar() {
  const { totalItems } = useCart()
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <NavLink to="/" className="navbar__brand">
          <img className="navbar__logo" src="/images/logo-sm.webp" alt="" width="44" height="44" />
          {storeConfig.name}
        </NavLink>
        <nav className="navbar__links" aria-label="Menu utama">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/tentang">Tentang</NavLink>
          <NavLink to="/keranjang" className="navbar__cart">
            <ShoppingBag size={18} aria-hidden="true" />
            Keranjang
            {totalItems > 0 && (
              <span className="navbar__badge" aria-label={`${totalItems} item`}>
                {totalItems}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
