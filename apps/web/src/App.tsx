import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toast } from '@heroui/react'
import AdminLoginPage from './admin/pages/AdminLoginPage.tsx'
import AdminDashboardLayout from './admin/layouts/AdminDashboardLayout.tsx'
import DashboardPage from './admin/pages/DashboardPage.tsx'
import ShopProductsPage from './admin/pages/ShopProductsPage.tsx'
import OrdersPage from './admin/pages/OrdersPage.tsx'
import CustomersPage from './admin/pages/CustomersPage.tsx'
import SettingsPage from './admin/pages/SettingsPage.tsx'
import StaffManagementPage from './admin/pages/StaffManagementPage.tsx'
import LocationManagementPage from './admin/pages/LocationManagementPage.tsx'
import { useAuthStore } from './store/authStore'

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const token = useAuthStore((state) => state.token)
  const hasSession = isAuthenticated && Boolean(token)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            hasSession ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/login"
          element={
            hasSession ? <Navigate to="/dashboard" replace /> : <AdminLoginPage />
          }
        />
        <Route path="/admin" element={<Navigate to={hasSession ? '/dashboard' : '/login'} replace />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
        <Route
          element={
            hasSession ? (
              <AdminDashboardLayout />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/products" element={<ShopProductsPage />} />
          <Route path="/product" element={<Navigate to="/products" replace />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/customer" element={<CustomersPage />} />
          <Route path="/staff" element={<StaffManagementPage />} />
          <Route path="/locations" element={<LocationManagementPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin/shop-products" element={<Navigate to="/products" replace />} />
        </Route>
        <Route path="*" element={<Navigate to={hasSession ? '/dashboard' : '/login'} replace />} />
      </Routes>
      <Toast.Provider placement="bottom end" />
    </BrowserRouter>
  )
}

export default App
