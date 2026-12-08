import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { toast } from '../../controllers/useToastStore'
import { getErrorMessage } from '../../services/api'
import Icon from '../components/Icon'

function Message({ error }: { error: string | null }) {
  return error ? (
    <p role="alert" className="mt-4 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
      {error}
    </p>
  ) : null
}

export default function AccountPage() {
  const navigate = useNavigate()
  const { token, user, ready } = useAuthStore()
  const init = useAuthStore((s) => s.init)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const changePassword = useAuthStore((s) => s.changePassword)
  const deleteAccount = useAuthStore((s) => s.deleteAccount)
  const logout = useAuthStore((s) => s.logout)

  // The form state is seeded once the profile is available (see ProfileForm below)
  if (!ready) return <p className="px-5 py-32 text-center text-sm text-muted">Loading your account…</p>
  if (!token) return <Navigate to="/login?next=/account" replace />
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

  return (
    <section className="mx-auto max-w-3xl px-5 py-12 md:px-10 lg:py-20">
      <p className="eyebrow">Your account</p>
      <h1 className="mt-5 font-display text-5xl tracking-[-.04em] md:text-7xl">Hello, {user.name.split(' ')[0]}.</h1>
      {user.role !== 'customer' && (
        <p className="mt-4 inline-block rounded-full bg-ink px-3 py-1 text-xs uppercase tracking-[.14em] text-white">{user.role}</p>
      )}

      <ProfileForm
        key={user._id + user.name + user.email + (user.phone ?? '')}
        initial={{ name: user.name, email: user.email, phone: user.phone ?? '' }}
        onSave={async (values) => {
          await updateProfile(values)
          toast.info('Profile saved.')
        }}
      />
      <PasswordForm
        onSave={async (current, next) => {
          await changePassword(current, next)
          toast.info('Password changed. Other devices were signed out.')
        }}
      />

      <div className="mt-14 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-8">
        <button
          type="button"
          onClick={() => {
            logout()
            navigate('/')
          }}
          className="secondary-button"
        >
          <Icon name="logout" /> Log out
        </button>
      </div>

      {user.role !== 'owner' && (
        <DeleteSection
          onDelete={async (password) => {
            await deleteAccount(password)
            toast.info('Your account has been deleted.')
            navigate('/')
          }}
        />
      )}
    </section>
  )
}

function ProfileForm({
  initial,
  onSave,
}: {
  initial: { name: string; email: string; phone: string }
  onSave: (values: { name: string; email: string; phone: string }) => Promise<void>
}) {
  const [form, setForm] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await onSave(form)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-12 border-t border-ink/10 pt-8">
      <h2 className="font-display text-3xl">Profile</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="p-name" className="eyebrow">Name</label>
          <input id="p-name" required value={form.name} onChange={set('name')} className="field mt-2" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="p-email" className="eyebrow">Email</label>
          <input id="p-email" type="email" required value={form.email} onChange={set('email')} className="field mt-2" autoComplete="email" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="p-phone" className="eyebrow">Phone</label>
          <input id="p-phone" type="tel" value={form.phone} onChange={set('phone')} className="field mt-2" autoComplete="tel" />
        </div>
      </div>
      <Message error={error} />
      <button type="submit" disabled={busy} className="primary-button mt-6">
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  )
}

function PasswordForm({ onSave }: { onSave: (current: string, next: string) => Promise<void> }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await onSave(current, next)
      setCurrent('')
      setNext('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-12 border-t border-ink/10 pt-8">
      <h2 className="font-display text-3xl">Change password</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="pw-current" className="eyebrow">Current password</label>
          <input id="pw-current" type="password" required value={current} onChange={(e) => setCurrent(e.target.value)} className="field mt-2" autoComplete="current-password" />
        </div>
        <div>
          <label htmlFor="pw-new" className="eyebrow">New password</label>
          <input id="pw-new" type="password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} className="field mt-2" autoComplete="new-password" />
        </div>
      </div>
      <Message error={error} />
      <button type="submit" disabled={busy} className="primary-button mt-6">
        {busy ? 'Updating…' : 'Update password'}
      </button>
    </form>
  )
}

function DeleteSection({ onDelete }: { onDelete: (password: string) => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await onDelete(password)
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <div className="mt-10 border-t border-ink/10 pt-8">
      <h2 className="font-display text-3xl">Delete account</h2>
      <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
        This permanently removes your account and your WhatsApp chat history with us. It cannot be undone.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-5 text-sm text-burgundy underline underline-offset-4">
          I want to delete my account
        </button>
      ) : (
        <form onSubmit={submit} className="mt-5 max-w-sm">
          <label htmlFor="del-pw" className="eyebrow">Confirm with your password</label>
          <input id="del-pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-2" autoComplete="current-password" />
          <Message error={error} />
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={busy} className="primary-button bg-burgundy hover:bg-burgundy-deep">
              {busy ? 'Deleting…' : 'Delete forever'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="secondary-button">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
