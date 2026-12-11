import { useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import Icon from '../components/Icon'
import Toaster from '../components/Toaster'

const nav = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/catalog', label: 'Catalog' },
  { to: '/admin/pricing', label: 'Prices' },
  { to: '/admin/leads', label: 'Leads' },
  { to: '/admin/comments', label: 'Comments' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/insights', label: 'Quiz insights' },
  { to: '/admin/team', label: 'Team', ownerOnly: true },
]

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const loadCatalog = useCatalogStore((s) => s.load)
  const navigate = useNavigate()

  useEffect(() => {
    void loadCatalog()
  }, [loadCatalog])

  const items = nav.filter((item) => !item.ownerOnly || user?.role === 'owner')

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-10">
          <Link to="/admin" className="flex items-center gap-3" aria-label="Admin overview">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-burgundy text-cream">
              <Icon name="sparkle" className="h-4 w-4" />
            </span>
            <span className="font-display text-xl">
              SpectraGuide<span className="text-gold">.</span> <span className="ml-1 text-xs uppercase tracking-[.2em] text-faint">Admin</span>
            </span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/" className="nav-link hidden sm:block">
              View shop
            </Link>
            <span className="hidden text-muted md:block">
              {user?.name} · {user?.role}
            </span>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/')
              }}
              className="icon-button grid"
              aria-label="Log out"
              title="Log out"
            >
              <Icon name="logout" className="h-4 w-4" />
            </button>
          </div>
        </div>
        <nav className="mx-auto max-w-[1280px] overflow-x-auto px-5 md:px-10" aria-label="Admin sections">
          <ul className="no-scrollbar flex gap-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `block whitespace-nowrap border-b-2 px-4 py-3 text-sm transition ${
                      isActive ? 'border-burgundy font-semibold text-burgundy' : 'border-transparent text-muted hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <Outlet />
      </main>
      <Toaster />
    </div>
  )
}
