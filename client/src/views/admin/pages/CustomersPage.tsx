import { useState } from 'react'
import { useAuthStore } from '../../../controllers/useAuthStore'
import { useRemote } from '../../../controllers/useRemote'
import { toast } from '../../../controllers/useToastStore'
import { customerApi, teamApi } from '../../../models/admin'
import type { User } from '../../../models/user'
import { formatDate, whatsappLink } from '../../../utils/format'
import ConfirmDialog from '../components/ConfirmDialog'
import { DataState, PageHeader, Pager, td, th } from '../components/Parts'
import ResetPasswordDialog from '../components/ResetPasswordDialog'

const LIMIT = 25

export default function CustomersPage() {
  const isOwner = useAuthStore((s) => s.user?.role === 'owner')
  const [page, setPage] = useState(1)
  const [resetting, setResetting] = useState<User | null>(null)
  const [removing, setRemoving] = useState<User | null>(null)
  const { data, error, loading, reload } = useRemote(() => customerApi.list({ page, limit: LIMIT }), `customers-${page}`)

  return (
    <>
      <PageHeader title="Customers" subtitle="People who signed up so they could chat with you on WhatsApp." />
      <DataState loading={loading} error={error} empty={!data || data.data.length === 0} emptyText="No customers have signed up yet." onRetry={reload}>
        {data && (
          <>
            <div className="relative mt-8 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse">
                <thead>
                  <tr className="border-b border-ink/10">
                    <th className={th}>Name</th>
                    <th className={th}>Email</th>
                    <th className={th}>Phone</th>
                    <th className={th}>Joined</th>
                    {isOwner && <th className={`${th} text-right`}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((c) => {
                    const link = whatsappLink(c.phone)
                    return (
                      <tr key={c._id} className="border-b border-ink/10 hover:bg-white/50">
                        <td className={`${td} font-semibold`}>{c.name}</td>
                        <td className={`${td} text-muted`}>{c.email}</td>
                        <td className={td}>
                          {c.phone ? (link ? <a href={link} target="_blank" rel="noreferrer" className="underline underline-offset-4">{c.phone}</a> : c.phone) : <span className="text-faint">—</span>}
                        </td>
                        <td className={`${td} whitespace-nowrap text-xs text-muted`}>{c.createdAt ? formatDate(c.createdAt) : '—'}</td>
                        {isOwner && (
                          <td className={`${td} whitespace-nowrap text-right`}>
                            <button type="button" onClick={() => setResetting(c)} className="text-sm underline underline-offset-4">Reset password</button>
                            <button type="button" onClick={() => setRemoving(c)} className="ml-5 text-sm text-burgundy underline underline-offset-4">Remove</button>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pager page={page} total={data.total} limit={LIMIT} onPage={setPage} />
          </>
        )}
      </DataState>

      {resetting && <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />}
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          confirmLabel="Remove customer"
          body={<>This deletes <strong className="text-ink">{removing.email}</strong> and their chat history with you. They can sign up again later.</>}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await teamApi.remove(removing._id)
            toast.info('Customer removed.')
            reload()
          }}
        />
      )}
    </>
  )
}
