import { useState } from 'react'
import { getErrorMessage } from '../../../services/api'
import Modal from './Modal'

interface Props {
  title: string
  body: React.ReactNode
  confirmLabel: string
  onConfirm: () => Promise<void>
  onClose: () => void
}

// Destructive confirmations: stays open and shows the server's message if the action fails
export default function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="text-sm leading-6 text-muted">{body}</div>
      {error && (
        <p role="alert" className="mt-4 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
          {error}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={run} disabled={busy} className="primary-button bg-burgundy hover:bg-burgundy-deep">
          {busy ? 'Working…' : confirmLabel}
        </button>
        <button type="button" onClick={onClose} className="secondary-button">
          Cancel
        </button>
      </div>
    </Modal>
  )
}
