import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Activity, Box, LayoutDashboard, LogOut, Package, Plus, Search, ShoppingCart, Users } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { api, API_MODE } from '../lib/api'
import { products as initialProducts, money, categoryIds, categories } from '../data/products'
import ProductArtwork from '../components/ProductArtwork'

const nav = [{label:'OVERVIEW',to:'/admin',icon:LayoutDashboard,end:true},{label:'PRODUCTS',to:'/admin/products',icon:Package},{label:'ORDERS',to:'/admin/orders',icon:ShoppingCart},{label:'CUSTOMERS',to:'/admin/users',icon:Users}]
export function AdminGuard() {
  const { user, authLoading, authError } = useStore()
  if (authLoading) return <div className="min-h-screen bg-[#080808] px-6 pt-40 text-center text-sm text-white/60">Verifying administrator session…</div>
  if (authError) return <div className="min-h-screen bg-[#080808] px-6 pt-40 text-center text-sm text-red-400">{authError}<p className="mt-4"><Link to="/admin/login" className="text-white underline">Return to administrator sign in</Link></p></div>
  return user?.role === 'admin' ? <Outlet/> : <Navigate to="/admin/login" replace/>
}
export function AdminLoginPage() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function submit(e){
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const account=await login(email,password)
      if(account.role!=='admin') throw new Error('Administrator access only.')
      navigate('/admin')
    } catch(err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return <div className="admin-login"><div className="admin-login-card"><div className="admin-brand"><span>N</span><strong>NOVA / CONTROL</strong></div><p className="mt-8 text-[10px] font-black tracking-[.3em] text-[#ed1c24]">STAFF ACCESS</p><h1 className="mt-3 font-display text-5xl font-black uppercase">Admin sign in<span className="text-[#ed1c24]">.</span></h1><form className="mt-8 space-y-5" onSubmit={submit}><label className="form-field"><span>EMAIL</span><input className="plain-input" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)}/></label><label className="form-field"><span>PASSWORD</span><input className="plain-input" type="password" required value={password} onChange={(e)=>setPassword(e.target.value)}/></label>{error&&<p className="form-error">{error}</p>}<button disabled={busy} className="btn-light w-full">{busy?'SIGNING IN…':'ENTER DASHBOARD'}</button></form><Link to="/" className="mt-7 inline-block text-xs text-white/45">← Back to storefront</Link></div></div>
}
function AdminLayout() { const { user, logout } = useStore(); const navigate=useNavigate(); return <div className="admin-layout"><aside className="admin-sidebar"><Link to="/admin" className="admin-brand"><span>N</span><strong>NOVA / CONTROL</strong></Link><p className="admin-label">WORKSPACE</p><nav>{nav.map(({label,to,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>`admin-nav-link ${isActive?'active':''}`}><Icon size={17}/>{label}</NavLink>)}</nav><div className="admin-sidebar-bottom"><div className="admin-user-dot">{user?.name?.slice(0,1)||'A'}</div><div className="min-w-0"><p className="truncate text-xs font-bold">{user?.name || 'Administrator'}</p><p className="mt-1 text-[10px] text-white/35">STORE ADMIN</p></div><button title="Sign out" onClick={async()=>{await logout();navigate('/')}} className="ml-auto text-white/40 hover:text-white"><LogOut size={17}/></button></div></aside><div className="admin-main"><header className="admin-topbar"><div><p className="text-[9px] font-black tracking-[.25em] text-white/35">NOVA / STORE MANAGEMENT</p><p className="mt-1 text-sm font-bold">Welcome back, {user?.name || 'Admin'}</p></div><Link to="/" className="text-[10px] font-black tracking-widest text-white/55 hover:text-[#ed1c24]">VIEW STOREFRONT ↗</Link></header><div className="admin-content"><Outlet/></div></div></div> }
export function AdminLayoutRoute(){return <AdminLayout/>}
export function DashboardPage(){
  const {catalog,orders,user}=useStore()
  const [remoteStats,setRemoteStats]=useState(null)
  const [loading,setLoading]=useState(API_MODE)
  const [error,setError]=useState('')
  useEffect(()=>{
    if(!API_MODE||!user?.token) return undefined
    let active=true
    setLoading(true)
    api.adminStats(user.token).then((stats)=>{
      if(active) setRemoteStats(stats)
    }).catch((err)=>{
      if(active) {
        setRemoteStats(null)
        setError(err.message)
      }
    }).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[user?.token])
  const stats=API_MODE
    ? [
      {label:'TOTAL PRODUCTS',value:remoteStats?.total_products??'—',icon:Box},
      {label:'TOTAL ORDERS',value:remoteStats?.total_orders??'—',icon:ShoppingCart},
      {label:'TOTAL CUSTOMERS',value:remoteStats?.total_users??'—',icon:Users},
      {label:'TOTAL REVENUE',value:remoteStats?money(remoteStats.total_revenue):'—',icon:Activity},
    ]
    : [
      {label:'TOTAL PRODUCTS',value:catalog.length,icon:Box},
      {label:'TOTAL ORDERS',value:orders.length,icon:ShoppingCart},
      {label:'TOTAL CUSTOMERS',value:0,icon:Users},
      {label:'TOTAL REVENUE',value:money(orders.reduce((sum,order)=>sum+Number(order.total||0),0)),icon:Activity},
    ]
  const visibleOrders=API_MODE?(remoteStats?.latest_orders||[]):orders.slice(0,5)
  return <><div className="admin-page-heading"><div><p className="admin-eyebrow">OVERVIEW / TODAY</p><h1>Dashboard</h1><p>Database-backed store activity.</p></div><span className="admin-date">{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</span></div>{error&&<p className="mb-5 text-sm text-red-600">{error}</p>}{loading&&<p className="mb-5 text-sm text-[#777]">Loading database statistics…</p>}<div className="stats-grid">{stats.map(({label,value,icon:Icon})=><article className="stat-card" key={label}><div className="flex items-center justify-between"><p>{label}</p><Icon size={18}/></div><h2>{value}</h2></article>)}</div><div className="admin-panel mt-7"><div className="flex items-center justify-between"><div><h2>Recent orders</h2><p>Latest activity from your customers.</p></div><Link to="/admin/orders" className="admin-text-link">VIEW ALL ↗</Link></div>{visibleOrders.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>DATE</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th></tr></thead><tbody>{visibleOrders.map((o,i)=><tr key={o.order_id||o.id||i}><td>#{o.order_id||o.id}</td><td>{new Date(o.created_at||Date.now()).toLocaleDateString()}</td><td>{o.item_count??o.items?.length??0}</td><td>{money(o.total||0)}</td><td><span className={`status-pill status-${(o.status||'pending').toLowerCase()}`}>{o.status||'Pending'}</span></td></tr>)}</tbody></table></div>:<div className="admin-empty"><ShoppingCart size={26}/><p>{loading?'Loading recent orders…':error?'Recent orders are unavailable until the API connection is restored.':'No orders have been placed yet.'}</p></div>}</div></>
}

function normalizeAdminProduct(p){
  const base=(import.meta.env.VITE_API_BASE_URL||'http://localhost:8081/shop-api').replace(/\/$/,'');
  const fallbackImage=initialProducts.find((item)=>item.id===Number(p.id))?.image||null;
  return {...p,id:Number(p.id),price:Number(p.price),stock:Number(p.stock),oldPrice:null,image:p.image?`${base}/uploads/${p.image}`:fallbackImage,fallbackImage,accent:'red'};
}

export function AdminProductsPage(){
  const {catalog,setCatalog,user}=useStore(); const [q,setQ]=useState(''); const [notice,setNotice]=useState(''); const [loading,setLoading]=useState(false);
  useEffect(()=>{ if(API_MODE&&user?.token){ setLoading(true); api.adminProducts(user.token).then(data=>setCatalog(data.map(normalizeAdminProduct))).catch(err=>setNotice(err.message)).finally(()=>setLoading(false)); } },[user?.token]);
  const filtered=catalog.filter(p=>p.name.toLowerCase().includes(q.toLowerCase()));
  async function remove(product){ if(!window.confirm(`Delete ${product.name}?`)) return; try{ if(API_MODE) await api.deleteProduct(product.id,user.token); setCatalog(old=>old.filter(p=>p.id!==product.id)); setNotice('Product deleted.'); }catch(err){setNotice(err.message)} }
  return <><div className="admin-page-heading"><div><p className="admin-eyebrow">CATALOGUE / INVENTORY</p><h1>Products</h1><p>Manage the products shown in your storefront.</p></div><Link to="/admin/products/new" className="admin-primary"><Plus size={16}/> ADD PRODUCT</Link></div>{notice&&<p className="mb-4 text-xs text-[#bd2027]">{notice}</p>}<div className="admin-panel"><div className="mb-5 flex items-center justify-between gap-4"><div><h2>All products <span className="muted-count">{catalog.length}</span></h2><p>{loading?'Loading products…':'Search and manage your catalogue.'}</p></div><label className="admin-search"><Search size={15}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products"/></label></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><div className="flex items-center gap-3"><div className="admin-product-thumb"><ProductArtwork product={p}/></div><span className="font-bold">{p.name}</span></div></td><td>{p.category}</td><td>{money(p.price)}</td><td>{p.stock}</td><td><span className={`inventory-pill ${p.stock>10?'in-stock':'low-stock'}`}>{p.stock>10?'IN STOCK':'LOW STOCK'}</span></td><td><div className="flex items-center gap-3"><Link to={`/admin/products/${p.id}`} className="admin-text-link">EDIT</Link><button onClick={()=>remove(p)} className="text-[9px] font-black tracking-widest text-[#c44]">DELETE</button></div></td></tr>)}</tbody></table></div>{!filtered.length&&<div className="admin-empty">No products match this search.</div>}</div></>
}

export function AdminProductFormPage(){
  const {catalog,setCatalog,user}=useStore(); const navigate=useNavigate(); const params=useParams(); const productId=params.id; const existing=catalog.find(p=>String(p.id)===productId);
  const [name,setName]=useState(existing?.name||''); const [category,setCategory]=useState(existing?.category||'Electronics'); const [price,setPrice]=useState(existing?.price||1499); const [stock,setStock]=useState(existing?.stock||10); const [description,setDescription]=useState(existing?.description||''); const [imageFile,setImageFile]=useState(null); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  useEffect(()=>{ if(existing){setName(existing.name);setCategory(existing.category||'Electronics');setPrice(existing.price);setStock(existing.stock);setDescription(existing.description||'')} },[existing?.id]);
  async function submit(e){
    e.preventDefault(); setError(''); setBusy(true);
    try{
      if(API_MODE){
        const form=new FormData(); form.append('name',name); form.append('category_id',categoryIds[category] || 1); form.append('price',price); form.append('stock',stock); form.append('description',description); if(imageFile)form.append('image',imageFile);
        if(productId) { form.append('id',productId); await api.updateProduct(form,user.token); } else await api.createProduct(form,user.token);
        const fresh=await api.adminProducts(user.token); setCatalog(fresh.map(normalizeAdminProduct));
      } else {
        const product={id:existing?.id||Date.now(),name,category,price:Number(price),stock:Number(stock),description,image:null,tag:'NEW ARRIVAL',color:'New arrival',accent:'red'};
        setCatalog(old=>existing?old.map(p=>p.id===existing.id?product:p):[product,...old]);
      }
      navigate('/admin/products');
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }
  return <><div className="admin-page-heading"><div><p className="admin-eyebrow">CATALOGUE / {productId?'EDIT':'NEW'}</p><h1>{productId?'Edit product':'Add product'}</h1><p>Upload a JPG, PNG or WEBP image up to 2 MB.</p></div><button className="admin-quiet" onClick={()=>navigate('/admin/products')}>CANCEL</button></div><form className="admin-panel admin-form" onSubmit={submit}><label>PRODUCT NAME<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Enter product name"/></label><div className="grid gap-5 sm:grid-cols-2"><label>CATEGORY<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}</select></label><label>PRICE (INR)<input type="number" min="1" step="0.01" required value={price} onChange={e=>setPrice(e.target.value)}/></label><label>STOCK<input type="number" min="0" required value={stock} onChange={e=>setStock(e.target.value)}/></label><label>PRODUCT IMAGE<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setImageFile(e.target.files?.[0]||null)}/>{existing?.image&&<img src={existing.image} alt="Current product" className="mt-2 h-24 w-36 object-contain bg-[#151515]"/>}</label></div><label>DESCRIPTION<textarea rows="4" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the product..."/></label>{error&&<p className="form-error">{error}</p>}<button disabled={busy} className="admin-primary w-fit">{busy?'SAVING…':'SAVE PRODUCT'}</button></form></>
}

export function AdminOrdersPage(){
  const {orders,setOrders,user}=useStore(); const [status,setStatus]=useState('All'); const [rows,setRows]=useState(API_MODE?[]:orders); const [notice,setNotice]=useState(''); const [loading,setLoading]=useState(API_MODE);
  useEffect(()=>{
    if(!API_MODE){setRows(orders);setLoading(false);return undefined}
    if(!user?.token){setRows([]);setLoading(false);return undefined}
    let active=true
    setRows([])
    setNotice('')
    setLoading(true)
    api.adminOrders(user.token).then(data=>{if(active)setRows(data)}).catch(err=>{if(active){setRows([]);setNotice(err.message)}}).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[user?.token,orders])
  const filtered=rows.filter(o=>status==='All'||o.status===status);
  async function changeStatus(order,next){ try{ if(API_MODE) await api.updateOrderStatus(order.order_id||order.id,next,user.token); setRows(current=>current.map(o=>(o.order_id||o.id)===(order.order_id||order.id)?{...o,status:next}:o)); if(!API_MODE)setOrders(current=>current.map(o=>(o.order_id||o.id)===(order.order_id||order.id)?{...o,status:next}:o)); setNotice('Order status updated.'); }catch(err){setNotice(err.message)} }
  return <>
    <div className="admin-page-heading"><div><p className="admin-eyebrow">FULFILMENT / ORDERS</p><h1>Orders</h1><p>Review customer orders and fulfilment status.</p></div><select className="admin-filter" value={status} onChange={e=>setStatus(e.target.value)}><option>All</option><option>Pending</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></div>
    {notice&&<p className="mb-4 text-xs text-[#bd2027]">{notice}</p>}
    <div className="admin-panel">
      {loading&&<div className="admin-empty">Loading orders…</div>}
      {!loading&&<><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER ID</th><th>DATE</th><th>CUSTOMER</th><th>TOTAL</th><th>STATUS</th><th>UPDATE STATUS</th></tr></thead><tbody>{filtered.map((o,i)=><tr key={o.order_id||o.id||i}><td><Link className="admin-text-link" to={`/admin/orders/${o.order_id||o.id}`}>#{o.order_id||o.id}</Link></td><td>{new Date(o.created_at||Date.now()).toLocaleDateString()}</td><td>{o.name||o.email||'Store customer'}</td><td>{money(o.total||0)}</td><td><span className={`status-pill status-${(o.status||'pending').toLowerCase()}`}>{o.status||'Pending'}</span></td><td><select className="admin-filter" value={o.status||'Pending'} onChange={e=>changeStatus(o,e.target.value)}><option>Pending</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></td></tr>)}</tbody></table></div>{!filtered.length&&<div className="admin-empty">{notice?'Orders are unavailable until the API connection is restored.':'No orders in this filter yet.'}</div>}</>}
    </div>
  </>
}
export function AdminOrderDetailPage(){
  const {id}=useParams()
  const {orders,user}=useStore()
  const [order,setOrder]=useState(()=>API_MODE?null:orders.find(o=>String(o.order_id||o.id)===id)||null)
  const [status,setStatus]=useState('Pending')
  const [notice,setNotice]=useState('')
  const [busy,setBusy]=useState(false)
  const [loading,setLoading]=useState(API_MODE)
  useEffect(()=>{
    if(!API_MODE){const localOrder=orders.find(o=>String(o.order_id||o.id)===id)||null;setOrder(localOrder);setStatus(localOrder?.status||'Pending');setLoading(false);return undefined}
    if(!user?.token){setOrder(null);setNotice('Administrator authentication is required.');setLoading(false);return undefined}
    let active=true
    setOrder(null);setNotice('');setLoading(true)
    api.orderDetail(id,user.token).then(data=>{if(active){setOrder(data);setStatus(data.status)}}).catch(err=>{if(active){setOrder(null);setNotice(err.message)}}).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[id,user?.token,orders])
  async function saveStatus(){if(!order)return;setBusy(true);setNotice('');try{if(API_MODE)await api.updateOrderStatus(id,status,user.token);setOrder({...order,status});setNotice('Order status updated.')}catch(err){setNotice(err.message)}finally{setBusy(false)}}
  return <>
    <div className="admin-page-heading"><div><p className="admin-eyebrow">FULFILMENT / ORDER DETAIL</p><h1>Order #{id}</h1><p>Review delivery information and line items.</p></div><Link to="/admin/orders" className="admin-quiet">BACK TO ORDERS</Link></div>
    {notice&&<p className="mb-4 text-xs text-[#bd2027]">{notice}</p>}
    {loading&&<div className="admin-empty">Loading order details…</div>}
    {!loading&&!order&&!notice&&<div className="admin-empty">Order not found.</div>}
    {order&&<div className="grid gap-6 lg:grid-cols-[1fr_330px]"><section className="admin-panel"><h2>Items in this order</h2><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>PRODUCT</th><th>QUANTITY</th><th>PRICE</th><th>SUBTOTAL</th></tr></thead><tbody>{(order.items||[]).map((item,i)=>{const qty=Number(item.qty??item.quantity??1);const price=Number(item.price??0);return <tr key={item.product_id||item.id||i}><td>{item.name}</td><td>{qty}</td><td>{money(price)}</td><td>{money(price*qty)}</td></tr>})}</tbody></table></div><div className="mt-6 flex justify-between border-t border-[#eee] pt-5"><span className="text-xs font-black tracking-widest">ORDER TOTAL</span><span className="font-display text-3xl font-black">{money(order.total)}</span></div></section><aside className="space-y-5"><section className="admin-panel"><h2>Customer details</h2><p className="mt-4 text-xs font-bold text-[#222]">{order.name||'Store customer'}</p><p className="mt-2 text-xs text-[#777]">{order.email||'Email unavailable'}</p><p className="mt-2 text-xs text-[#777]">{order.phone||'Phone not available'}</p><div className="mt-5 border-t border-[#eee] pt-4"><p className="text-[8px] font-black tracking-widest text-[#999]">DELIVERY ADDRESS</p><p className="mt-2 text-xs leading-6 text-[#555]">{order.address||'Address unavailable'}</p></div></section><section className="admin-panel"><h2>Fulfilment status</h2><select className="admin-filter mt-4 w-full" value={status} onChange={e=>setStatus(e.target.value)}><option>Pending</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select><button className="admin-primary mt-4 w-full" disabled={busy} onClick={saveStatus}>{busy?'SAVING…':'SAVE STATUS'}</button><p className="mt-3 text-[9px] text-[#999]">Order placed: {new Date(order.created_at||Date.now()).toLocaleString()}</p></section></aside></div>}
  </>
}

export function AdminUsersPage(){
  const {user}=useStore(); const [rows,setRows]=useState([]); const [error,setError]=useState(''); const [loading,setLoading]=useState(API_MODE);
  useEffect(()=>{
    if(!API_MODE){setRows([]);setLoading(false);return undefined}
    if(!user?.token){setRows([]);setLoading(false);return undefined}
    let active=true
    setRows([]);setError('');setLoading(true)
    api.users(user.token).then(data=>{if(active)setRows(data)}).catch(err=>{if(active){setRows([]);setError(err.message)}}).finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[user?.token]);
  return <><div className="admin-page-heading"><div><p className="admin-eyebrow">CUSTOMER DIRECTORY</p><h1>Customers</h1><p>Registered customer accounts are listed here.</p></div></div><div className="admin-panel">{API_MODE?<><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>JOINED</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{row.name}</td><td>{row.email}</td><td>{row.role}</td><td>{new Date(row.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>{loading&&<div className="admin-empty">Loading registered customers…</div>}{!loading&&!rows.length&&!error&&<div className="admin-empty">No customers have registered yet.</div>}{error&&<p className="mt-4 text-xs text-red-600">{error}</p>}</>:<div className="admin-empty"><Users size={28}/><p>Customer accounts are available from the live database when API mode is enabled.</p></div>}</div></>
}
