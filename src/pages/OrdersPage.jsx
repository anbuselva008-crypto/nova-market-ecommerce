import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PackageCheck } from 'lucide-react'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import { useStore } from '../context/StoreContext'
import { money } from '../data/products'
import { api, API_MODE } from '../lib/api'

export default function OrdersPage() {
  const { user, orders, setOrders, logout, authLoading, authError } = useStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(API_MODE)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!API_MODE) {
      setLoading(false)
      return undefined
    }
    if (authLoading) {
      setLoading(true)
      return undefined
    }
    if (!user?.token) {
      setOrders([])
      setLoading(false)
      return undefined
    }

    let active = true
    setOrders([])
    setError('')
    setLoading(true)
    api.myOrders(user.token).then((data) => {
      if (active) setOrders(data)
    }).catch((requestError) => {
      if (active) {
        setOrders([])
        setError(requestError.message)
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [authLoading, user?.id, user?.token])

  const message = error || authError

  return <div className="min-h-screen bg-[#080808] text-white">
    <SiteHeader />
    <main className="mx-auto max-w-[1180px] px-6 pb-24 pt-36 sm:px-10">
      <p className="text-[10px] font-black tracking-[.3em] text-[#ed1c24]">YOUR ACCOUNT</p>
      <h1 className="mt-3 font-display text-6xl font-black uppercase">Order history<span className="text-[#ed1c24]">.</span></h1>
      {user && <div className="mt-3 flex flex-wrap items-center gap-4">
        <p className="text-sm text-white/40">Signed in as {user.email}</p>
        <button type="button" onClick={async () => { await logout(); navigate('/') }} className="text-[10px] font-black tracking-[.2em] text-white/50 transition hover:text-[#ed1c24]">SIGN OUT ↗</button>
      </div>}
      {message && <p className="mt-6 text-sm text-red-400">{message}</p>}
      <div className="mt-10">
        {authLoading || loading ? <div className="empty-state">Loading your order history…</div>
          : API_MODE && !user ? <div className="empty-state"><PackageCheck size={34}/><h2>SIGN IN TO VIEW ORDERS</h2><p>Your order history is private to your account.</p><Link to="/login" className="btn-light mt-5 inline-flex">SIGN IN</Link></div>
            : orders.length ? <div className="space-y-3">{orders.map((order,index)=> <article key={order.order_id || order.id || index} className="order-line"><div><Link to={`/orders/${order.order_id || order.id}`} className="text-[10px] tracking-widest text-white/45 transition hover:text-[#ed1c24]">ORDER / {order.order_id || order.id} ↗</Link><p className="mt-2 font-display text-2xl font-bold uppercase">{new Date(order.created_at || Date.now()).toLocaleDateString()}</p><p className="mt-1 text-xs text-white/45">{order.items?.length || 0} line items</p></div><div className="text-right"><span className={`status-pill status-${(order.status || 'pending').toLowerCase()}`}>{order.status || 'Pending'}</span><p className="mt-3 font-display text-2xl font-black">{money(order.total || 0)}</p></div></article>)}</div>
              : <div className="empty-state"><PackageCheck size={34}/><h2>NO ORDERS YET</h2><p>Your next favourite find is waiting.</p><Link to="/products" className="btn-light mt-5 inline-flex">EXPLORE PRODUCTS</Link></div>}
      </div>
    </main>
    <Footer />
  </div>
}
