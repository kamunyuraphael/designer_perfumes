import { useState, type FormEvent } from 'react'
import { teamApi } from '../../../models/admin'
import type { User } from '../../../models/user'
import { toast } from '../../../controllers/useToastStore'
import { getErrorMessage } from '../../../services/api'
import Modal from './Modal'

// The owner sets a new password for an admin or customer who forgot theirs (there is no email service)
export default function ResetPasswordDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await teamApi.resetPassword(user._id, password)
      toast.info(`Password reset for ${user.email}. They have been signed out everywhere.`)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Reset password" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="text-sm leading-6 text-muted">
          Set a new password for <strong className="text-ink">{user.name}</strong> ({user.email}) and share it with them
          privately.
        </p>
        <label htmlFor="reset-pw" className="eyebrow mt-5 block">New password</label>
        <input id="reset-pw" type="text" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-2" autoComplete="off" />
        <p className="mt-2 text-xs text-muted">At least 8 characters.</p>
        {error && (
          <p role="alert" className="mt-4 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <button type="submit" disabled={busy} className="primary-button">
            {busy ? 'Saving…' : 'Reset password'}
          </button>
          <button type="button" onClick={onClose} className="secondary-button">
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  )
}
