import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './controllers/useAuthStore'
import AdminLayout from './views/admin/AdminLayout'
import CatalogAdminPage from './views/admin/pages/CatalogAdminPage'
import CommentsPage from './views/admin/pages/CommentsPage'
import CustomersPage from './views/admin/pages/CustomersPage'
import DashboardPage from './views/admin/pages/DashboardPage'
import InsightsPage from './views/admin/pages/InsightsPage'
import LeadsPage from './views/admin/pages/LeadsPage'
import PricingPage from './views/admin/pages/PricingPage'
import TeamPage from './views/admin/pages/TeamPage'
import RequireStaff, { OwnerOnly } from './views/admin/RequireStaff'
import Layout from './views/layouts/Layout'
import AccountPage from './views/pages/AccountPage'
import AuthPage from './views/pages/AuthPage'
import HomePage from './views/pages/HomePage'
import NotFoundPage from './views/pages/NotFoundPage'
import PerfumePage from './views/pages/PerfumePage'
import SetupPage from './views/pages/SetupPage'

export default function App() {
  const init = useAuthStore((s) => s.init)

  // Checks a stored session with the server once on startup
  useEffect(() => {
    void init()
  }, [init])

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="perfume/:code" element={<PerfumePage />} />
          <Route path="login" element={<AuthPage mode="login" />} />
          <Route path="register" element={<AuthPage mode="register" />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="setup" element={<SetupPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route
          path="admin"
          element={
            <RequireStaff>
              <AdminLayout />
            </RequireStaff>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="catalog" element={<CatalogAdminPage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="comments" element={<CommentsPage />} />
          <Route path="leads" element={<LeadsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route
            path="team"
            element={
              <OwnerOnly>
                <TeamPage />
              </OwnerOnly>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
