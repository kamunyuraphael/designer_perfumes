import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { useRemote } from '../../controllers/useRemote'
import { authApi } from '../../models/user'
import { getErrorMessage } from '../../services/api'
import Icon from '../components/Icon'

// Only same-site paths are allowed, so a crafted ?next= cannot send people elsewhere
const safeNext = (value: string | null): string => (value && /^\/(?!\/)/.test(value) ? value : '/')

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const token = useAuthStore((s) => s.token)
  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)

  // A brand-new install has no owner yet, so the login page points to the setup screen
  const setupStatus = useRemote(() => authApi.setupStatus(), 'setup-status')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (token && !submitting) return <Navigate to={next} replace />

  const reason = (location.state as { reason?: string } | null)?.reason
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: event.target.value }))

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (isLogin) await login(form.email, form.password)
      else await register({ name: form.name, email: form.email, password: form.password, phone: form.phone.trim() || undefined })
      navigate(next, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  const switchTo = `${isLogin ? '/register' : '/login'}${params.toString() ? `?${params.toString()}` : ''}`

  return (
    <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:px-10 lg:grid-cols-2 lg:px-16 lg:py-20">
      <div className="flex flex-col justify-center lg:pr-12">
        <p className="eyebrow">
          <Icon name="sparkle" className="h-4 w-4" /> {isLogin ? 'Welcome back' : 'Join Mini Spectra'}
        </p>
        <h1 className="mt-6 font-display text-6xl leading-[.9] tracking-[-.045em] md:text-8xl">
          {isLogin ? (
            <>
              Good to see <em className="font-normal text-burgundy">you.</em>
            </>
          ) : (
            <>
              Let&apos;s find <em className="font-normal text-burgundy">your scent.</em>
            </>
          )}
        </h1>
        <p className="mt-6 max-w-md text-base leading-7 text-muted">
          {reason === 'chat'
            ? 'Log in or create a free account to continue to WhatsApp. It lets us know who we are chatting with and what you are interested in.'
            : 'An account lets you chat with us on WhatsApp with your shortlist and quiz result already filled in. Browsing never needs one.'}
        </p>
      </div>

      <form onSubmit={onSubmit} className="w-full max-w-lg bg-white/60 p-7 md:p-10" noValidate>
        {setupStatus.data?.needsSetup && (
          <p className="mb-6 border-l-2 border-gold bg-gold/10 px-4 py-3 text-sm">
            No owner account exists yet.{' '}
            <Link to="/setup" className="font-semibold underline underline-offset-4">
              Set up your store
            </Link>
          </p>
        )}
        {!isLogin && (
          <div>
            <label htmlFor="name" className="eyebrow">Your name</label>
            <input id="name" required autoComplete="name" value={form.name} onChange={set('name')} className="field mt-2" />
          </div>
        )}
        <div className={isLogin ? '' : 'mt-5'}>
          <label htmlFor="email" className="eyebrow">Email</label>
          <input id="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className="field mt-2" />
        </div>
        {!isLogin && (
          <div className="mt-5">
            <label htmlFor="phone" className="eyebrow">
              Phone <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input id="phone" type="tel" autoComplete="tel" placeholder="+254 7XX XXX XXX" value={form.phone} onChange={set('phone')} className="field mt-2" />
          </div>
        )}
        <div className="mt-5">
          <label htmlFor="password" className="eyebrow">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={isLogin ? undefined : 8}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={set('password')}
            className="field mt-2"
          />
          {!isLogin && <p className="mt-2 text-xs text-muted">At least 8 characters.</p>}
        </div>

        {error && (
          <p role="alert" className="mt-5 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="primary-button mt-7 w-full">
          {submitting ? 'One moment…' : isLogin ? 'Log in' : 'Create my account'}
        </button>
        <p className="mt-6 text-center text-sm text-muted">
          {isLogin ? 'New here?' : 'Already have an account?'}{' '}
          <Link to={switchTo} className="font-semibold text-ink underline underline-offset-4">
            {isLogin ? 'Create an account' : 'Log in'}
          </Link>
        </p>
        {isLogin && (
          <p className="mt-3 text-center text-xs text-faint">Forgot your password? Message us on Instagram and we will reset it.</p>
        )}
      </form>
    </section>
  )
}
