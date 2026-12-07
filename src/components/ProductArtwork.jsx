import { useEffect, useState } from 'react'
import { products as demoProducts } from '../data/products'

export default function ProductArtwork({ product, className = '', imageClassName = '' }) {
  const localProduct = demoProducts.find((item) => item.id === Number(product?.id ?? product?.product_id) || item.name === product?.name)
  const fallbackImage = product?.fallbackImage || localProduct?.image || null
  const primaryImage = product?.image || fallbackImage
  const [imageSource, setImageSource] = useState(primaryImage)

  useEffect(() => {
    setImageSource(primaryImage)
  }, [primaryImage])

  function handleImageError() {
    if (fallbackImage && imageSource !== fallbackImage) {
      setImageSource(fallbackImage)
      return
    }
    setImageSource(null)
  }

  if (imageSource) {
    const alt = [product?.name || 'Product', product?.color].filter(Boolean).join(' - ')

    return <div className={`product-artwork product-artwork-photo ${className}`}>
      <img src={imageSource} alt={`${alt} product photograph`} className={imageClassName} loading={imageClassName === 'hero-product-image' ? 'eager' : 'lazy'} onError={handleImageError} />
    </div>
  }

  return <div className={`product-artwork product-artwork-unavailable ${className}`} role="img" aria-label={`Photo unavailable for ${product?.name || 'product'}`}>
    <span>PHOTO UNAVAILABLE</span>
  </div>
}
