import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, UserRound, Menu, X, Heart } from 'lucide-react'
import { BrandMark, SwooshMark } from './BrandMark'
import { useStore } from '../context/StoreContext'

const links = [['HOME', '/'], ['SHOP', '/products'], ['ELECTRONICS', '/products?category=Electronics'], ['HOME & LIVING', '/products?category=Home%20%26%20Living'], ['NEW ARRIVALS', '/products?sort=newest']]
export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { cartCount, favorites, user } = useStore()
  const navigate = useNavigate()
  function submitSearch(event) { event.preventDefault(); navigate(`/products?search=${encodeURIComponent(query)}`); setSearchOpen(false); setOpen(false) }
  return <header className="site-header absolute inset-x-0 top-0 z-30">
    <div className="header-inner mx-auto flex h-24 max-w-[1440px] items-center justify-between px-6 sm:px-10 xl:px-12">
      <Link to="/" className="flex items-center gap-6 text-white" aria-label="NOVA Market home"><BrandMark/><SwooshMark/></Link>
      <nav className="hidden items-center gap-7 xl:flex" aria-label="Primary navigation">
        {links.map(([label, href], index) => <NavLink key={label} to={href} end={index === 0} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>)}
      </nav>
      <div className="flex items-center gap-3 sm:gap-5">
        <button className="header-icon" aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Search size={23}/></button>
        <Link className="header-icon relative" to="/wishlist" aria-label="Wishlist"><Heart size={23}/>{favorites.length > 0 && <span className="cart-badge">{favorites.length}</span>}</Link>
        <Link className="header-icon relative" to="/cart" aria-label="Shopping cart"><ShoppingBag size={23}/>{cartCount > 0 && <span className="cart-badge">{cartCount}</span>}</Link>
        <Link className="profile-dot" to={user ? user.role === 'admin' ? '/admin' : '/orders' : '/login'} aria-label="Account"><UserRound size={15}/></Link>
        <button className="header-icon xl:hidden" aria-label="Open menu" onClick={() => setOpen(!open)}>{open ? <X size={23}/> : <Menu size={23}/>}</button>
      </div>
    </div>
    {open && <nav className="mobile-menu xl:hidden">{links.map(([label, href]) => <Link key={label} to={href} onClick={() => setOpen(false)}>{label}</Link>)}</nav>}
    {searchOpen && <form onSubmit={submitSearch} className="search-panel mx-auto flex max-w-3xl gap-3 px-6"><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all products..."/><button type="submit">SEARCH</button></form>}
  </header>
}
