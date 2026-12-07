import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, PackageCheck } from 'lucide-react'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import ProductArtwork from '../components/ProductArtwork'
import { useStore } from '../context/StoreContext'
import { money } from '../data/products'
import { api, API_MODE } from '../lib/api'

export default function OrderDetailPage() {
  const { id } = useParams()
  const { user, orders, authLoading } = useStore()
  const [order, setOrder] = useState(() => API_MODE ? null : orders.find((item) => String(item.order_id || item.id) === id) || null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(API_MODE)

  useEffect(() => {
    if (!API_MODE) {
      setOrder(orders.find((item) => String(item.order_id || item.id) === id) || null)
      setLoading(false)
      return undefined
    }
    if (authLoading) {
      setOrder(null)
      setLoading(true)
      return undefined
    }
    if (!user?.token) {
      setOrder(null)
      setError('Sign in to view this order.')
      setLoading(false)
      return undefined
    }

    let active = true
    setOrder(null)
    setError('')
    setLoading(true)
    api.myOrderDetail(id, user.token).then((data) => {
      if (active) setOrder(data)
    }).catch((requestError) => {
      if (active) {
        setOrder(null)
        setError(requestError.message)
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [authLoading, id, orders, user?.token])

  return <div className="min-h-screen bg-[#080808] text-white">
    <SiteHeader />
    <main className="mx-auto max-w-[1120px] px-6 pb-24 pt-36 sm:px-10">
      <Link to="/orders" className="mb-8 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-white/45 hover:text-white"><ArrowLeft size={14}/> BACK TO ORDERS</Link>
      <p className="text-[10px] font-black tracking-[.3em] text-[#ed1c24]">YOUR ACCOUNT / ORDER DETAILS</p>
      <h1 className="mt-3 font-display text-6xl font-black uppercase">Order #{id}<span className="text-[#ed1c24]">.</span></h1>
      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}
      {loading && <div className="mt-8 border border-white/10 p-8 text-sm text-white/45">Loading order details…</div>}
      {!loading && order && <>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-white/[.03] p-5"><div><p className="text-[9px] font-black tracking-[.22em] text-white/40">ORDER PLACED</p><p className="mt-2 text-sm">{new Date(order.created_at || Date.now()).toLocaleString()}</p></div><span className={`status-pill status-${(order.status || 'pending').toLowerCase()}`}>{order.status || 'Pending'}</span><div className="text-right"><p className="text-[9px] font-black tracking-[.22em] text-white/40">ORDER TOTAL</p><p className="mt-1 font-display text-3xl font-black">{money(order.total)}</p></div></div>
        <section className="mt-8"><div className="mb-5 flex items-center gap-3"><PackageCheck className="text-[#ed1c24]" size={20}/><h2 className="text-xs font-black tracking-[.2em]">ITEMS IN THIS ORDER</h2></div><div className="space-y-3">{(order.items || []).map((item,index)=>{const qty=Number(item.qty ?? item.quantity ?? 1);const price=Number(item.price ?? 0);return <article key={item.product_id || item.id || index} className="cart-row"><div className="cart-thumb"><ProductArtwork product={item}/></div><div className="min-w-0 flex-1"><h3 className="font-display text-2xl font-bold uppercase">{item.name}</h3><p className="mt-1 text-xs text-white/45">Quantity: {qty}</p></div><p className="font-display text-2xl font-black">{money(price * qty)}</p></article>})}</div></section>
        <section className="mt-8 grid gap-4 sm:grid-cols-2"><div className="border border-white/10 p-5"><p className="text-[9px] font-black tracking-[.2em] text-white/40">DELIVERY NAME</p><p className="mt-2 text-sm">{order.name || user?.name}</p></div><div className="border border-white/10 p-5"><p className="text-[9px] font-black tracking-[.2em] text-white/40">DELIVERY PHONE</p><p className="mt-2 text-sm">{order.phone || 'Not available'}</p></div><div className="border border-white/10 p-5 sm:col-span-2"><p className="text-[9px] font-black tracking-[.2em] text-white/40">DELIVERY ADDRESS</p><p className="mt-2 text-sm leading-6">{order.address || 'Address unavailable'}</p></div></section>
      </>}
    </main>
    <Footer />
  </div>
}
