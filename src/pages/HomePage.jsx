import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, MoveUpRight, ShieldCheck, Truck, RotateCcw, Sparkles } from 'lucide-react'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import ProductArtwork from '../components/ProductArtwork'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import { categories, money } from '../data/products'

export default function HomePage() {
  const { catalog, addToCart, catalogLoading, catalogError } = useStore()
  const [selectedId, setSelectedId] = useState(null)
  const navigate = useNavigate()
  const featured = useMemo(() => catalog.slice(0, 8), [catalog])
  const heroChoices = useMemo(() => catalog.slice(0, 3), [catalog])
  const heroProduct = catalog.find((item) => String(item.id) === String(selectedId)) || heroChoices[0] || catalog[0]
  function buyNow() { if (!heroProduct) return; if (addToCart(heroProduct, 1)) navigate('/checkout') }
  return <div className="min-h-screen bg-[#080808] text-white">
    <section className="hero-shell relative mx-auto min-h-[810px] max-w-[1600px] overflow-hidden rounded-b-[28px] border-x border-white/5">
      <div className="hero-bg-lines" aria-hidden="true"/><SiteHeader/>
      <div className="hero-watermark" aria-hidden="true">EVERYDAY</div>
      <div className="hero-copy absolute left-[7.1%] top-[43%] z-10 -translate-y-1/2 sm:top-[44%]">
        <p className="mb-1 text-[11px] font-black uppercase tracking-[.44em] text-white/60">THOUGHTFULLY SELECTED</p>
        <h1 className="font-display text-[clamp(4.7rem,10.5vw,10rem)] font-black uppercase leading-[.77] tracking-[-.065em]"><span className="text-[#f10d16]">Find</span><br/><span className="ml-[.42em] bg-gradient-to-r from-white via-white to-white/35 bg-clip-text text-transparent">more.</span></h1>
        <p className="mt-7 font-display text-[clamp(.85rem,1.7vw,1.45rem)] font-bold italic tracking-[.42em] text-white/85">Everyday essentials</p>
      </div>
      {heroProduct && <>
        <div className="hero-year absolute right-[11%] top-[39%] z-10">FEATURED FIND</div>
        <ProductArtwork product={heroProduct} className="hero-product-art" imageClassName="hero-product-image"/>
        <div className="hero-price absolute right-[9%] top-[64%] z-10 flex items-end gap-3"><span className="font-display text-5xl font-black leading-none text-[#f10d16] sm:text-6xl">{money(heroProduct.price)}</span><div><span className="mb-1 inline-block rounded-full bg-[#ed1c24] px-4 py-2 text-[9px] font-bold lowercase">featured</span><p className="max-w-[220px] font-display text-base font-black uppercase leading-[1.05] tracking-wider sm:text-xl">{heroProduct.name}</p><p className="mt-1 text-[10px] font-bold uppercase tracking-[.18em] text-white/45">{heroProduct.category}</p></div></div>
        <div className="hero-dots absolute right-[4.8%] top-[43%] z-20 hidden flex-col gap-3 md:flex">{[0,1,2,3,4].map((d) => <span key={d} className={d === 4 ? 'active' : ''}/>)}</div>
        <div className="hero-colors absolute bottom-[6.7%] left-[5.7%] z-20"><p className="mb-4 text-[10px] font-black tracking-[.2em]">FEATURED PICKS :</p><div className="flex gap-3 sm:gap-5">{heroChoices.map((product) => <button key={product.id} onClick={() => setSelectedId(product.id)} className={`featured-choice ${String(heroProduct.id) === String(product.id) ? 'selected' : ''}`} aria-label={`Feature ${product.name}`}><ProductArtwork product={product}/></button>)}</div></div>
        <div className="hero-actions absolute bottom-[7.5%] left-1/2 z-20 flex w-[min(88%,410px)] -translate-x-1/2 gap-3 sm:w-auto sm:gap-8"><button className="btn-light flex-1 sm:w-[180px]" onClick={() => addToCart(heroProduct, 1)}>ADD TO CART</button><button className="btn-outline flex-1 sm:w-[162px]" onClick={buyNow}>BUY NOW</button></div>
        <div className="hero-inspiration absolute bottom-[8.4%] right-[6%] z-10 hidden max-w-[315px] lg:block"><h2>THE NOVA EDIT</h2><p>Useful objects, considered details and everyday favourites. Explore a growing collection chosen to make daily life a little better.</p></div>
      </>}
      {!heroProduct && <div className="absolute inset-0 grid place-items-center px-6 text-center"><p className={catalogError?'max-w-xl text-red-400':'text-white/60'}>{catalogLoading?'Loading products from the store…':catalogError||'No products are available yet.'}</p></div>}
      <div className="absolute bottom-0 left-[6%] h-20 w-px rotate-[24deg] bg-[#9b481c]/40"/>
    </section>

    <section className="mx-auto max-w-[1320px] px-6 py-24 sm:px-10 lg:py-32">
      <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"><div><p className="mb-4 text-[10px] font-black tracking-[.34em] text-[#ed1c24]">A BETTER EVERYDAY</p><h2 className="font-display text-5xl font-black uppercase leading-[.9] sm:text-7xl">Good finds.<br/><span className="text-[#ed1c24]">Good living.</span></h2></div><p className="max-w-md text-sm leading-7 text-white/45">Explore practical technology, thoughtful home pieces, useful accessories and everyday style. Find what fits your life.</p></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} onAdd={(p) => addToCart(p)}/>)}</div>
      {!featured.length&&<p className={`py-8 text-center text-sm ${catalogError?'text-red-400':'text-white/45'}`}>{catalogLoading?'Loading products…':catalogError||'No products are available right now.'}</p>}
      <div className="mt-10 flex justify-center"><Link to="/products" className="btn-outline inline-flex items-center gap-3">EXPLORE ALL PRODUCTS <ArrowRight size={16}/></Link></div>
    </section>
    <section className="feature-strip border-y border-white/10 bg-[#111] px-6 py-10 sm:px-10"><div className="mx-auto grid max-w-[1240px] gap-8 sm:grid-cols-3"><div className="flex items-center gap-4"><Truck size={24} className="text-[#ed1c24]"/><div><p className="text-xs font-black tracking-widest">DELIVERY OPTIONS</p><p className="mt-1 text-xs text-white/40">Clear and reliable shipping</p></div></div><div className="flex items-center gap-4"><RotateCcw size={24} className="text-[#ed1c24]"/><div><p className="text-xs font-black tracking-widest">EASY RETURNS</p><p className="mt-1 text-xs text-white/40">A straightforward return process</p></div></div><div className="flex items-center gap-4"><ShieldCheck size={24} className="text-[#ed1c24]"/><div><p className="text-xs font-black tracking-widest">SECURE CHECKOUT</p><p className="mt-1 text-xs text-white/40">Your details stay protected</p></div></div></div></section>
    <section className="mx-auto max-w-[1320px] px-6 py-24 sm:px-10"><div className="mb-10 flex items-end justify-between gap-4"><div><p className="text-[10px] font-black tracking-[.3em] text-[#ed1c24]">BROWSE BY INTEREST</p><h2 className="mt-3 font-display text-5xl font-black uppercase">Shop categories<span className="text-[#ed1c24]">.</span></h2></div><Sparkles className="mb-2 text-[#ed1c24]" size={28}/></div><div className="grid gap-5 sm:grid-cols-2">{categories.filter((item) => item !== 'All').map((category, index) => <Link key={category} to={`/products?category=${encodeURIComponent(category)}`} className={`category-tile ${index % 2 ? 'category-tile-alt' : ''}`}><span>0{index + 1} / CATEGORY</span><h3>{category.toUpperCase()}</h3><p>Explore the collection</p><MoveUpRight size={24}/></Link>)}</div></section>
    <Footer/>
  </div>
}
