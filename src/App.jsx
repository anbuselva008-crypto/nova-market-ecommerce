import { Route, Routes } from 'react-router-dom'
import { AdminGuard, AdminLayoutRoute, AdminLoginPage, AdminOrderDetailPage, AdminOrdersPage, AdminProductFormPage, AdminProductsPage, AdminUsersPage, DashboardPage } from './pages/AdminPages'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import CheckoutPage, { OrderSuccessPage } from './pages/CheckoutPage'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import WishlistPage from './pages/WishlistPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return <Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/products" element={<ProductsPage/>}/>
    <Route path="/product/:id" element={<ProductPage/>}/>
    <Route path="/cart" element={<CartPage/>}/>
    <Route path="/wishlist" element={<WishlistPage/>}/>
    <Route path="/checkout" element={<CheckoutPage/>}/>
    <Route path="/order-success" element={<OrderSuccessPage/>}/>
    <Route path="/login" element={<LoginPage/>}/>
    <Route path="/register" element={<RegisterPage/>}/>
    <Route path="/orders" element={<OrdersPage/>}/>
    <Route path="/orders/:id" element={<OrderDetailPage/>}/>
    <Route path="/admin/login" element={<AdminLoginPage/>}/>
    <Route element={<AdminGuard/>}>
      <Route path="/admin" element={<AdminLayoutRoute/>}>
        <Route index element={<DashboardPage/>}/>
        <Route path="products" element={<AdminProductsPage/>}/>
        <Route path="products/new" element={<AdminProductFormPage/>}/>
        <Route path="products/:id" element={<AdminProductFormPage/>}/>
        <Route path="orders" element={<AdminOrdersPage/>}/>
        <Route path="orders/:id" element={<AdminOrderDetailPage/>}/>
        <Route path="users" element={<AdminUsersPage/>}/>
      </Route>
    </Route>
    <Route path="*" element={<NotFoundPage/>}/>
  </Routes>
}
