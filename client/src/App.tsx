import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './controllers/useAuthStore'
import Layout from './views/layouts/Layout'
import AccountPage from './views/pages/AccountPage'
import AuthPage from './views/pages/AuthPage'
import HomePage from './views/pages/HomePage'
import NotFoundPage from './views/pages/NotFoundPage'
import PerfumePage from './views/pages/PerfumePage'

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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
