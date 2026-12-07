import { Heart } from 'lucide-react'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'

export default function WishlistPage() {
  const { catalog, favorites, addToCart } = useStore()
  const savedProducts = catalog.filter((product) => favorites.includes(String(product.id)))

  return <div className="min-h-screen bg-[#080808] text-white">
    <SiteHeader />
    <main className="mx-auto max-w-[1320px] px-6 pb-24 pt-36 sm:px-10">
      <p className="text-[10px] font-black tracking-[.3em] text-[#ed1c24]">YOUR SAVED FINDS</p>
      <h1 className="mt-3 font-display text-6xl font-black uppercase">Wishlist<span className="text-[#ed1c24]">.</span></h1>
      {savedProducts.length ? <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {savedProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
      </div> : <div className="empty-state mt-10">
        <Heart size={34} />
        <h2>YOUR WISHLIST IS EMPTY</h2>
        <p>Save products you love and find them here later.</p>
      </div>}
    </main>
    <Footer />
  </div>
}
