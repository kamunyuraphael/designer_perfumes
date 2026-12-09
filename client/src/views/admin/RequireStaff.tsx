import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'

// Only the owner and admins may enter. Customers see a clear message instead of a blank screen.
export default function RequireStaff({ children }: { children: React.ReactNode }) {
  const { token, user, ready } = useAuthStore()
  const init = useAuthStore((s) => s.init)
  const location = useLocation()

  if (!ready) return <p className="px-5 py-32 text-center text-sm text-muted">Checking your access…</p>
  if (!token) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (!user) {
    return (
      <div className="px-5 py-32 text-center">
        <p className="font-display text-3xl">We could not load your account.</p>
        <button type="button" onClick={() => void init()} className="primary-button mt-6">
          Try again
        </button>
      </div>
    )
  }
  if (user.role === 'customer') {
    return (
      <div className="px-5 py-32 text-center">
        <p className="font-display text-4xl">This area is for the SpectraGuide team.</p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted">Your account does not have admin access.</p>
        <Link to="/" className="primary-button mt-8">
          Back to the shop
        </Link>
      </div>
    )
  }
  return <>{children}</>
}

export function OwnerOnly({ children }: { children: React.ReactNode }) {
  const role = useAuthStore((s) => s.user?.role)
  if (role !== 'owner') {
    return (
      <div className="py-24 text-center">
        <p className="font-display text-3xl">Owner access only.</p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted">Only the owner can manage team accounts.</p>
      </div>
    )
  }
  return <>{children}</>
}
