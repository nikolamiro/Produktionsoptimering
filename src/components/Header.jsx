import Image from './Image'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Icon from './Icon'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { count } = useCart()

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/" onClick={() => setOpen(false)}>
          <Image src="/images/logo.png" alt="Fikabaren, startsida" loading="eager" sizes="160px" />
        </Link>

        <nav id="main-navigation" aria-label="Huvudmeny" className={`nav ${open ? 'nav-open' : ''}`}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Hem</NavLink>
          <NavLink to="/meny" onClick={() => setOpen(false)}>Meny</NavLink>
          <NavLink to="/om-oss" onClick={() => setOpen(false)}>Om oss</NavLink>
          <NavLink to="/kontakt" onClick={() => setOpen(false)}>Kontakt</NavLink>
        </nav>

        <div className="header-actions">
          <Link to="/varukorg" className="cart-link" aria-label={`Varukorg, ${count} varor`}>
            <Icon name="ShoppingBag" size={22} />
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          <button className="menu-toggle" aria-label={open ? 'Stäng menyn' : 'Öppna menyn'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
            <Icon name={open ? 'X' : 'Menu'} size={24} />
          </button>
        </div>
      </div>
    </header>
  )
}
