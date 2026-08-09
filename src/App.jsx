import { Routes, Route, Navigate } from 'react-router-dom'
import DashboardLayout  from './components/layout/DashboardLayout'
import OverviewPage     from './pages/OverviewPage'
import OrdersPage       from './pages/OrdersPage'
import ProductsPage     from './pages/ProductsPage'
import UsersPage        from './pages/UsersPage'
import DestinationsPage from './pages/DestinationsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index             element={<OverviewPage />} />
        <Route path="orders"       element={<OrdersPage />} />
        <Route path="products"     element={<ProductsPage />} />
        <Route path="users"        element={<UsersPage />} />
        <Route path="destinations" element={<DestinationsPage />} />
        {/* Catch-all → home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
