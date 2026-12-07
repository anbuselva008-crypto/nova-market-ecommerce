import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import SectionHeading from '../components/SectionHeading'
import { useStore } from '../context/StoreContext'
import { categories } from '../data/products'
export default function ProductsPage() {
  const { catalog, addToCart, catalogLoading, catalogError } = useStore()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const [category, setCategory] = useState(params.get('category') || 'All')
  const [sort, setSort] = useState(params.get('sort') || 'featured')
  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return [...catalog].filter((p) => (category === 'All' || p.category === category) && (!q || `${p.name} ${p.color || ''} ${p.description || ''}`.toLowerCase().includes(q))).sort((a,b) => sort === 'price-low' ? a.price-b.price : sort === 'price-high' ? b.price-a.price : sort === 'name' ? a.name.localeCompare(b.name) : 0)
  }, [catalog, search, category, sort])
  function setFilter(type, value) { if (type === 'category') setCategory(value); if (type === 'sort') setSort(value); setParams((current) => { const next = new URLSearchParams(current); next.set(type, value); return next }) }
  return <div className="min-h-screen bg-[#080808] text-white"><div className="catalog-hero"><SiteHeader/><div className="mx-auto max-w-[1320px] px-6 pb-16 pt-36 sm:px-10"><p className="text-[10px] font-black tracking-[.35em] text-[#ed1c24]">THE CATALOGUE</p><h1 className="mt-4 font-display text-6xl font-black uppercase leading-none sm:text-8xl">Find what <span className="text-[#ed1c24]">fits.</span></h1><p className="mt-5 max-w-lg text-sm leading-7 text-white/45">Explore a considered mix of products for your home, work and everyday life.</p></div></div>
    <main className="mx-auto max-w-[1320px] px-6 py-14 sm:px-10"><div className="mb-8 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-center"><div className="flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setFilter('category', item)} className={`filter-chip ${category === item ? 'active' : ''}`}>{item.toUpperCase()}</button>)}</div><div className="flex flex-col gap-3 sm:flex-row"><label className="search-input"><Search size={16}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products"/></label><label className="sort-input"><SlidersHorizontal size={15}/><select value={sort} onChange={(e) => setFilter('sort', e.target.value)}><option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option><option value="sale">Sale items</option></select></label></div></div>
      <div className="mb-6 flex items-center justify-between text-xs text-white/40"><span>{filtered.length} PRODUCTS</span><span>A LITTLE SOMETHING FOR EVERY DAY</span></div>
      {catalogLoading ? <div className="empty-state">Loading products from the store…</div>
        : catalogError ? <div className="empty-state"><Search size={30}/><h2>CATALOGUE UNAVAILABLE</h2><p>{catalogError}</p></div>
          : filtered.length ? <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map((product) => <ProductCard key={product.id} product={product} onAdd={(p) => addToCart(p)}/>)}</div>
            : <div className="empty-state"><Search size={30}/><h2>{catalog.length?'NO MATCHES FOUND':'NO PRODUCTS AVAILABLE'}</h2><p>{catalog.length?'Try a different search or category.':'The store catalogue is currently empty.'}</p>{catalog.length>0&&<button onClick={() => { setSearch(''); setFilter('category','All') }}>CLEAR FILTERS</button>}</div>}</main><Footer/></div>
}
