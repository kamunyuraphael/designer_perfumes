import { useState, type FormEvent } from 'react'
import { useAuthStore } from '../../../controllers/useAuthStore'
import { useRemote } from '../../../controllers/useRemote'
import { toast } from '../../../controllers/useToastStore'
import { teamApi } from '../../../models/admin'
import type { User } from '../../../models/user'
import { getErrorMessage } from '../../../services/api'
import { formatDate } from '../../../utils/format'
import ConfirmDialog from '../components/ConfirmDialog'
import Modal from '../components/Modal'
import { DataState, PageHeader, td, th } from '../components/Parts'
import ResetPasswordDialog from '../components/ResetPasswordDialog'

function AddAdminDialog({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await teamApi.createAdmin(form)
      toast.info(`${form.name} can now log in as an admin.`)
      onCreated()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal title="Add an admin" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="text-sm leading-6 text-muted">Admins manage the catalog, leads and insights. They cannot manage accounts.</p>
        <label htmlFor="a-name" className="eyebrow mt-5 block">Name</label>
        <input id="a-name" required value={form.name} onChange={set('name')} className="field mt-2" />
        <label htmlFor="a-email" className="eyebrow mt-5 block">Email</label>
        <input id="a-email" type="email" required value={form.email} onChange={set('email')} className="field mt-2" />
        <label htmlFor="a-pw" className="eyebrow mt-5 block">Temporary password</label>
        <input id="a-pw" type="text" required minLength={8} value={form.password} onChange={set('password')} className="field mt-2" autoComplete="off" />
        <p className="mt-2 text-xs text-muted">At least 8 characters. Share it privately; they can change it after logging in.</p>
        {error && <p role="alert" className="mt-4 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">{error}</p>}
        <div className="mt-6 flex gap-3">
          <button type="submit" disabled={busy} className="primary-button">{busy ? 'Adding…' : 'Add admin'}</button>
          <button type="button" onClick={onClose} className="secondary-button">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}

export default function TeamPage() {
  const me = useAuthStore((s) => s.user)
  const { data, error, loading, reload } = useRemote(() => teamApi.list(), 'team')
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState<User | null>(null)
  const [removing, setRemoving] = useState<User | null>(null)

  return (
    <>
      <PageHeader
        title="Team"
        subtitle="The owner and the admins who help run the catalog."
        actions={<button type="button" onClick={() => setAdding(true)} className="primary-button">Add an admin</button>}
      />
      <DataState loading={loading} error={error} empty={!data || data.length === 0} emptyText="No staff accounts found." onRetry={reload}>
        {data && (
          <div className="relative mt-8 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr className="border-b border-ink/10">
                  <th className={th}>Name</th>
                  <th className={th}>Email</th>
                  <th className={th}>Role</th>
                  <th className={th}>Added</th>
                  <th className={`${th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u._id} className="border-b border-ink/10 hover:bg-white/50">
                    <td className={`${td} font-semibold`}>{u.name}{u._id === me?._id && <span className="ml-2 text-xs font-normal text-faint">(you)</span>}</td>
                    <td className={`${td} text-muted`}>{u.email}</td>
                    <td className={td}><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] ${u.role === 'owner' ? 'bg-ink text-white' : 'bg-gold/20 text-[#7a5030]'}`}>{u.role}</span></td>
                    <td className={`${td} whitespace-nowrap text-xs text-muted`}>{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      {u.role === 'owner' ? (
                        <span className="text-xs text-faint">Change your password in Account</span>
                      ) : (
                        <>
                          <button type="button" onClick={() => setResetting(u)} className="text-sm underline underline-offset-4">Reset password</button>
                          <button type="button" onClick={() => setRemoving(u)} className="ml-5 text-sm text-burgundy underline underline-offset-4">Remove</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataState>

      {adding && <AddAdminDialog onClose={() => setAdding(false)} onCreated={reload} />}
      {resetting && <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />}
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          confirmLabel="Remove admin"
          body={<>{removing.email} will lose access straight away. This cannot be undone.</>}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await teamApi.remove(removing._id)
            toast.info('Admin removed.')
            reload()
          }}
        />
      )}
    </>
  )
}
