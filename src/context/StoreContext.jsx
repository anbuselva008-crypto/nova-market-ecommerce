import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { products as demoProducts } from '../data/products'
import { api, API_MODE } from '../lib/api'

const StoreContext = createContext(null)
const readJSON = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

export function StoreProvider({ children }) {
  const [items, setItems] = useState(() => readJSON('nova-market-cart', []))
  const [favorites, setFavorites] = useState(() => {
    const saved = readJSON('nova-market-favorites', [])
    return Array.isArray(saved) ? [...new Set(saved.map(String))] : []
  })
  const [user, setUser] = useState(() => readJSON('nova-market-user', null))
  const [authLoading, setAuthLoading] = useState(() => API_MODE && Boolean(readJSON('nova-market-user', null)?.token))
  const [authError, setAuthError] = useState('')
  const [orders, setOrders] = useState(() => API_MODE ? [] : readJSON('nova-market-orders', []))
  const [catalog, setCatalog] = useState(() => API_MODE ? [] : demoProducts)
  const [catalogLoading, setCatalogLoading] = useState(API_MODE)
  const [catalogError, setCatalogError] = useState('')
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const toastId = useRef(0)

  useEffect(() => localStorage.setItem('nova-market-cart', JSON.stringify(items)), [items])
  useEffect(() => localStorage.setItem('nova-market-favorites', JSON.stringify(favorites)), [favorites])
  useEffect(() => localStorage.setItem('nova-market-user', JSON.stringify(user)), [user])
  useEffect(() => {
    if (API_MODE) {
      localStorage.removeItem('nova-market-orders')
      return
    }
    localStorage.setItem('nova-market-orders', JSON.stringify(orders))
  }, [orders])
  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  useEffect(() => {
    if (!API_MODE) return undefined
    let active = true
    setCatalogLoading(true)
    api.products().then((data) => {
      if (!Array.isArray(data)) throw new Error('The product API returned an invalid catalogue.')
      if (active) {
        setCatalog(data.map(normalizeProduct))
        setCatalogError('')
      }
    }).catch((error) => {
      if (active) {
        setCatalog([])
        setCatalogError(error.message)
      }
    }).finally(() => {
      if (active) setCatalogLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!API_MODE) return undefined
    let active = true
    const savedUser = readJSON('nova-market-user', null)
    if (!savedUser?.token) {
      setAuthLoading(false)
      return undefined
    }
    setAuthLoading(true)
    api.me(savedUser.token).then((account) => {
      if (active) {
        setUser({ ...account, token: savedUser.token })
        setAuthError('')
      }
    }).catch((error) => {
      if (!active) return
      if (error.status === 401) {
        setUser(null)
        setOrders([])
      }
      setAuthError(error.message)
    }).finally(() => {
      if (active) setAuthLoading(false)
    })
    return () => { active = false }
  }, [])

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  function showToast(message) {
    window.clearTimeout(toastTimer.current)
    const id = ++toastId.current
    setToast({ id, message })
    toastTimer.current = window.setTimeout(() => {
      setToast((current) => current?.id === id ? null : current)
    }, 2400)
  }

  function addToCart(product, quantity = 1) {
    if (Number(product.stock) <= 0) {
      showToast('This product is out of stock.')
      return false
    }

    const productId = String(product.id)
    const amount = Math.max(1, Math.floor(Number(quantity) || 1))
    setItems((current) => {
      const existing = current.filter((entry) => String(entry.id) === productId)
      const otherItems = current.filter((entry) => String(entry.id) !== productId)
      if (!existing.length) return [...otherItems, { ...product, quantity: amount }]
      const currentQuantity = existing.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0)
      return [...otherItems, { ...existing[0], ...product, quantity: currentQuantity + amount }]
    })
    showToast('Added to cart')
    return true
  }

  function toggleFavorite(product) {
    const productId = String(product.id)
    const removing = favorites.includes(productId)
    setFavorites((current) => {
      const unique = [...new Set(current.map(String))]
      return unique.includes(productId)
        ? unique.filter((id) => id !== productId)
        : [...unique, productId]
    })
    showToast(removing ? 'Removed from wishlist' : 'Added to wishlist')
  }

  function updateQuantity(id, quantity) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item))
  }
  function removeFromCart(id) { setItems((current) => current.filter((item) => item.id !== id)) }
  function clearCart() { setItems([]) }

  async function login(email, password) {
    let account
    if (API_MODE) {
      const response = await api.login(email, password)
      account = { ...response.user, token: response.token }
    } else {
      if (!email.includes('@') || password.length < 6) throw new Error('Enter a valid email and a password of at least 6 characters.')
      const isAdmin = email.toLowerCase() === 'admin@novamarket.local'
      if (isAdmin && password !== 'Admin@123') throw new Error('Demo admin password is Admin@123.')
      account = { id: isAdmin ? 1 : Date.now(), name: isAdmin ? 'Store Admin' : email.split('@')[0], email, role: isAdmin ? 'admin' : 'user', token: 'demo-token' }
    }
    setAuthError('')
    setOrders([])
    setUser(account)
    return account
  }
  async function register(name, email, password) {
    if (!name.trim() || !email.includes('@') || password.length < 8) throw new Error('Enter your name, a valid email and a password with at least 8 characters.')
    let account
    if (API_MODE) {
      const response = await api.register(name, email, password)
      account = { ...response.user, token: response.token }
    } else {
      account = { id: Date.now(), name: name.trim(), email, role: 'user', token: 'demo-token' }
    }
    setAuthError('')
    setOrders([])
    setUser(account)
    return account
  }
  async function logout() {
    let revokeFailed = false
    if (API_MODE && user?.token) {
      try {
        await api.logout(user.token)
      } catch {
        revokeFailed = true
      }
    }
    setUser(null)
    setOrders([])
    setAuthError('')
    if (revokeFailed) showToast('Signed out here, but the server could not revoke the session.')
  }
  async function placeOrder(details) {
    const orderItems = items.map((item) => ({ product_id: item.id, qty: item.quantity }))
    let created
    if (API_MODE) {
      created = await api.createOrder({ ...details, items: orderItems }, user.token)
    } else {
      created = { order_id: `NV-${String(Date.now()).slice(-7)}`, total: cartTotal, status: 'Pending', created_at: new Date().toISOString(), items: [...items] }
    }
    setOrders((current) => [created, ...current])
    clearCart()
    return created
  }

  const value = useMemo(() => ({ items, favorites, user, authLoading, authError, orders, catalog, catalogLoading, catalogError, cartCount, cartTotal, addToCart, toggleFavorite, updateQuantity, removeFromCart, clearCart, login, register, logout, placeOrder, setCatalog, setOrders }), [items, favorites, user, authLoading, authError, orders, catalog, catalogLoading, catalogError, cartCount, cartTotal])
  return <StoreContext.Provider value={value}>
    {children}
    {toast && <div key={toast.id} className="store-toast" role="status" aria-live="polite">{toast.message}</div>}
  </StoreContext.Provider>
}
export const useStore = () => useContext(StoreContext)

function normalizeProduct(product) {
  const fallbackImage = demoProducts.find((item) => item.id === Number(product.id))?.image || null
  const image = product.image ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/shop-api'}/uploads/${product.image}` : fallbackImage
  return { ...product, id: Number(product.id), price: Number(product.price), oldPrice: product.old_price ? Number(product.old_price) : null, stock: Number(product.stock), category: product.category || 'General', image, fallbackImage }
}
