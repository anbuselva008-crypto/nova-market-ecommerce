import { Link } from 'react-router-dom'
import { ArrowUpRight, Heart } from 'lucide-react'
import { money } from '../data/products'
import { useStore } from '../context/StoreContext'
import ProductArtwork from './ProductArtwork'

export default function ProductCard({ product, onAdd }) {
  const { favorites, toggleFavorite } = useStore()
  const isFavorite = favorites.includes(String(product.id))

  return <article className="product-card group">
    <div className="product-visual">
      <Link to={`/product/${product.id}`} className="product-visual-link" aria-label={`View ${product.name}`}>
        <span className="product-tag">{product.tag || 'FEATURED'}</span>
        <ProductArtwork product={product} className="product-card-art" imageClassName="product-card-image" />
        <span className="product-view">VIEW <ArrowUpRight size={13}/></span>
      </Link>
      <button
        type="button"
        className={`wish-button ${isFavorite ? 'is-saved' : ''}`}
        onClick={() => toggleFavorite(product)}
        aria-label={`${isFavorite ? 'Remove from' : 'Add to'} wishlist: ${product.name}`}
        aria-pressed={isFavorite}
      >
        <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
    </div>
    <div className="flex items-start justify-between gap-3 pt-4">
      <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-white/40">{product.category || 'General'}</p><Link to={`/product/${product.id}`} className="mt-1 block text-sm font-extrabold tracking-wide text-white transition hover:text-[#f3232b]">{product.name}</Link><p className="mt-1 text-xs text-white/45">{product.color || 'Everyday essential'}</p></div>
      <div className="text-right"><p className="text-sm font-extrabold">{money(product.price)}</p>{product.oldPrice && <p className="text-xs text-white/35 line-through">{money(product.oldPrice)}</p>}</div>
    </div>
    <button type="button" disabled={Number(product.stock) <= 0} className="mt-4 w-full border border-white/20 py-3 text-[10px] font-black tracking-[.2em] text-white transition hover:border-[#f3232b] hover:bg-[#f3232b] disabled:cursor-not-allowed disabled:opacity-40" onClick={() => onAdd?.(product)}>{Number(product.stock) <= 0 ? 'OUT OF STOCK' : 'QUICK ADD'}</button>
  </article>
}
