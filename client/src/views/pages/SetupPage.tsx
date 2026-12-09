import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { useRemote } from '../../controllers/useRemote'
import { authApi } from '../../models/user'
import { getErrorMessage } from '../../services/api'
import Icon from '../components/Icon'

// One-time screen that creates the owner account. It closes as soon as an owner exists.
export default function SetupPage() {
  const navigate = useNavigate()
  const setup = useAuthStore((s) => s.setup)
  const status = useRemote(() => authApi.setupStatus(), 'setup-status')
  const [form, setForm] = useState({ name: '', email: '', password: '', setupKey: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  if (status.loading && !status.data) return <p className="px-5 py-32 text-center text-sm text-muted">Checking the store…</p>
  if (status.error) {
    return (
      <div className="px-5 py-32 text-center" role="alert">
        <p className="font-display text-3xl">We could not reach the server.</p>
        <p className="mt-3 text-sm text-muted">{status.error}</p>
        <button type="button" onClick={status.reload} className="primary-button mt-6">
          Try again
        </button>
      </div>
    )
  }
  if (status.data && !status.data.needsSetup && !busy) return <Navigate to="/login" replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await setup({ name: form.name, email: form.email, password: form.password, setupKey: form.setupKey || undefined })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:px-10 lg:grid-cols-2 lg:px-16 lg:py-20">
      <div className="flex flex-col justify-center lg:pr-12">
        <p className="eyebrow">
          <Icon name="sparkle" className="h-4 w-4" /> First-time setup
        </p>
        <h1 className="mt-6 font-display text-6xl leading-[.9] tracking-[-.045em] md:text-8xl">
          Create the <em className="font-normal text-burgundy">owner.</em>
        </h1>
        <p className="mt-6 max-w-md text-base leading-7 text-muted">
          This account runs the catalog and can add other admins. There can only be one owner, and this screen disappears
          once it exists.
        </p>
      </div>
      <form onSubmit={submit} className="w-full max-w-lg bg-white/60 p-7 md:p-10">
        <div>
          <label htmlFor="s-name" className="eyebrow">Your name</label>
          <input id="s-name" required value={form.name} onChange={set('name')} className="field mt-2" autoComplete="name" />
        </div>
        <div className="mt-5">
          <label htmlFor="s-email" className="eyebrow">Email</label>
          <input id="s-email" type="email" required value={form.email} onChange={set('email')} className="field mt-2" autoComplete="email" />
        </div>
        <div className="mt-5">
          <label htmlFor="s-pw" className="eyebrow">Password</label>
          <input id="s-pw" type="password" required minLength={8} value={form.password} onChange={set('password')} className="field mt-2" autoComplete="new-password" />
          <p className="mt-2 text-xs text-muted">At least 8 characters.</p>
        </div>
        {status.data?.requiresSetupKey && (
          <div className="mt-5">
            <label htmlFor="s-key" className="eyebrow">Setup key</label>
            <input id="s-key" type="password" required value={form.setupKey} onChange={set('setupKey')} className="field mt-2" autoComplete="off" />
            <p className="mt-2 text-xs text-muted">The ADMIN_SETUP_KEY from the server settings.</p>
          </div>
        )}
        {error && (
          <p role="alert" className="mt-5 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className="primary-button mt-7 w-full">
          {busy ? 'Creating…' : 'Create owner account'}
        </button>
        <p className="mt-6 text-center text-sm text-muted">
          Already set up? <Link to="/login" className="font-semibold text-ink underline underline-offset-4">Log in</Link>
        </p>
      </form>
    </section>
  )
}
