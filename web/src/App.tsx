import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import AdminLayout from './admin/AdminLayout.tsx'
import AdminOrderDetailPage from './admin/AdminOrderDetailPage.tsx'
import AdminOrderListPage from './admin/AdminOrderListPage.tsx'
import AdminProductCreatePage from './admin/AdminProductCreatePage.tsx'
import AdminProductEditPage from './admin/AdminProductEditPage.tsx'
import AdminProductListPage from './admin/AdminProductListPage.tsx'
import RequireAdmin from './auth/RequireAdmin.tsx'
import RequireAuth from './auth/RequireAuth.tsx'
import Layout from './components/Layout.tsx'
import AccountPage from './pages/AccountPage.tsx'
import CartPage from './pages/CartPage.tsx'
import CheckoutPage from './pages/CheckoutPage.tsx'
import HomePage from './pages/HomePage.tsx'
import LoginPage from './pages/LoginPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import OrderDetailPage from './pages/OrderDetailPage.tsx'
import OrderHistoryPage from './pages/OrderHistoryPage.tsx'
import OrderSuccessPage from './pages/OrderSuccessPage.tsx'
import ProductDetailPage from './pages/ProductDetailPage.tsx'
import ProductListPage from './pages/ProductListPage.tsx'
import RegisterPage from './pages/RegisterPage.tsx'

// The dashboard pulls in the chart library (recharts, large). lazy(): its code is a separate
// file, downloaded only when an admin opens /admin, never by shoppers.
const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage.tsx'))

// URL -> page. Every route sits inside <Layout>, so all pages share the header and footer.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="san-pham" element={<ProductListPage />} />
        <Route path="san-pham/:slug" element={<ProductDetailPage />} />
        <Route path="dang-nhap" element={<LoginPage />} />
        <Route path="dang-ky" element={<RegisterPage />} />
        {/* Logged-in users only: others are sent to /dang-nhap?redirect=/tai-khoan */}
        <Route
          path="tai-khoan"
          element={
            <RequireAuth>
              <AccountPage />
            </RequireAuth>
          }
        />
        <Route
          path="tai-khoan/don-hang"
          element={
            <RequireAuth>
              <OrderHistoryPage />
            </RequireAuth>
          }
        />
        <Route
          path="tai-khoan/don-hang/:code"
          element={
            <RequireAuth>
              <OrderDetailPage />
            </RequireAuth>
          }
        />
        <Route path="gio-hang" element={<CartPage />} />
        <Route
          path="thanh-toan"
          element={
            <RequireAuth>
              <CheckoutPage />
            </RequireAuth>
          }
        />
        <Route
          path="dat-hang-thanh-cong/:code"
          element={
            <RequireAuth>
              <OrderSuccessPage />
            </RequireAuth>
          }
        />
        {/* "*" matches any URL not listed above */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Admin area: its own layout (no shop header), admins only */}
      <Route
        path="admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route
          index
          element={
            // Shown while the dashboard file downloads
            <Suspense fallback={<p className="text-slate-500">Đang tải...</p>}>
              <AdminDashboardPage />
            </Suspense>
          }
        />
        <Route path="san-pham" element={<AdminProductListPage />} />
        <Route path="san-pham/moi" element={<AdminProductCreatePage />} />
        <Route path="san-pham/:id" element={<AdminProductEditPage />} />
        <Route path="don-hang" element={<AdminOrderListPage />} />
        <Route path="don-hang/:code" element={<AdminOrderDetailPage />} />
      </Route>
    </Routes>
  )
}
