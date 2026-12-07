const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/shop-api').replace(/\/$/, '')
export const API_MODE = import.meta.env.VITE_API_MODE !== 'false'

async function request(path, { method = 'GET', body, token, isForm = false } = {}) {
  const headers = {}
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  let response
  try {
    response = await fetch(`${API_BASE}/${path}`, {
      method, headers, body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error(`Cannot reach the NOVA Market API at ${API_BASE}. Check that Apache and MySQL are running.`)
  }
  let data
  try {
    data = await response.json()
  } catch {
    const error = new Error(response.ok ? 'The API returned an invalid response.' : `Request failed (${response.status}).`)
    error.status = response.status
    throw error
  }
  if (!response.ok || data.success === false) {
    const error = new Error(data.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  return data.data ?? data
}

export const api = {
  products: (params = {}) => request(`products/list.php?${new URLSearchParams(params)}`),
  product: (id) => request(`products/get.php?id=${encodeURIComponent(id)}`),
  login: (email, password) => request('auth/login.php', { method: 'POST', body: { email, password } }),
  register: (name, email, password) => request('auth/register.php', { method: 'POST', body: { name, email, password } }),
  me: (token) => request('auth/me.php', { token }),
  logout: (token) => request('auth/logout.php', { method: 'POST', token }),
  createOrder: (payload, token) => request('orders/create.php', { method: 'POST', body: payload, token }),
  myOrders: (token) => request('orders/mine.php', { token }),
  myOrderDetail: (id, token) => request(`orders/mine_detail.php?id=${encodeURIComponent(id)}`, { token }),
  adminStats: (token) => request('admin/stats.php', { token }),
  adminProducts: (token) => request('products/list.php?admin=1', { token }),
  createProduct: (form, token) => request('products/create.php', { method: 'POST', body: form, token, isForm: true }),
  updateProduct: (form, token) => request('products/update.php', { method: 'POST', body: form, token, isForm: true }),
  deleteProduct: (id, token) => request('products/delete.php', { method: 'POST', body: { id }, token }),
  adminOrders: (token, status = '') => request(`orders/list.php?status=${encodeURIComponent(status)}`, { token }),
  orderDetail: (id, token) => request(`orders/detail.php?id=${encodeURIComponent(id)}`, { token }),
  updateOrderStatus: (id, status, token) => request('orders/status.php', { method: 'POST', body: { id, status }, token }),
  users: (token) => request('admin/users.php', { token }),
}
