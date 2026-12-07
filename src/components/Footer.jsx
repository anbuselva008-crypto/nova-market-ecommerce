import { Link } from 'react-router-dom'
import { Instagram, ArrowUpRight } from 'lucide-react'
import { BrandMark } from './BrandMark'
export default function Footer() {
  return <footer className="border-t border-white/10 bg-[#080808] px-6 py-12 text-white sm:px-10">
    <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div><BrandMark/><p className="mt-5 max-w-xs text-sm leading-6 text-white/45">Considered essentials for the way you live, work and move through every day.</p><a href="https://www.instagram.com/" className="mt-5 inline-flex items-center gap-2 text-sm text-white/70" target="_blank" rel="noreferrer"><Instagram size={17}/> Instagram <ArrowUpRight size={14}/></a></div>
      <div><h3 className="footer-title">EXPLORE</h3><div className="footer-links"><Link to="/products">All products</Link><Link to="/products?category=Electronics">Electronics</Link><Link to="/products?category=Home%20%26%20Living">Home & Living</Link><Link to="/products?category=Accessories">Accessories</Link></div></div>
      <div><h3 className="footer-title">YOUR ACCOUNT</h3><div className="footer-links"><Link to="/login">Sign in</Link><Link to="/cart">Shopping cart</Link><Link to="/orders">My orders</Link></div></div>
      <div><h3 className="footer-title">NEED HELP?</h3><div className="footer-links"><a href="mailto:support@example.com">Contact support</a><span>Shipping information</span><span>Returns & exchanges</span></div></div>
    </div>
    <div className="mx-auto mt-12 flex max-w-[1240px] flex-col justify-between gap-3 border-t border-white/10 pt-5 text-[10px] uppercase tracking-[.22em] text-white/35 sm:flex-row"><span>© 2026 NOVA Market</span><span>Good things, chosen well.</span></div>
  </footer>
}
