import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useRemote } from '../../../controllers/useRemote'
import { toast } from '../../../controllers/useToastStore'
import { commentApi } from '../../../models/comment'
import { formatDate } from '../../../utils/format'
import ConfirmDialog from '../components/ConfirmDialog'
import { DataState, PageHeader, Pager, td, th } from '../components/Parts'

const LIMIT = 20

export default function CommentsPage() {
  const [page, setPage] = useState(1)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)
  const { data, error, loading, reload } = useRemote(() => commentApi.listAll(page), `comments-${page}`)

  return (
    <>
      <PageHeader title="Comments" subtitle="What customers wrote on the scent pages, newest first. Remove anything that is rude, spam or wrong." />
      <DataState loading={loading} error={error} empty={!data || data.data.length === 0} emptyText="No comments yet." onRetry={reload}>
        {data && (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr className="border-b border-ink/10">
                    <th className={th}>When</th>
                    <th className={th}>Scent</th>
                    <th className={th}>Customer</th>
                    <th className={th}>Comment</th>
                    <th className={th}><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((c) => (
                    <tr key={c._id} className="border-b border-ink/10 hover:bg-white/50">
                      <td className={`${td} whitespace-nowrap text-xs text-muted`}>{formatDate(c.createdAt)}</td>
                      <td className={td}>
                        <Link to={`/perfume/${c.perfumeCode}`} className="font-semibold hover:text-burgundy">{c.perfumeCode}</Link>
                      </td>
                      <td className={td}>
                        <p>{c.author?.name ?? c.authorName}</p>
                        {c.author && <p className="text-xs text-muted">{c.author.email}</p>}
                      </td>
                      <td className={`${td} max-w-md whitespace-pre-line break-words`}>{c.text}</td>
                      <td className={td}>
                        <button type="button" onClick={() => setPendingDelete(c._id)} className="text-xs text-burgundy underline underline-offset-4">Remove</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pager page={page} total={data.total} limit={LIMIT} onPage={setPage} />
          </>
        )}
      </DataState>
      {pendingDelete && (
        <ConfirmDialog
          title="Remove this comment?"
          body="It disappears from the scent page straight away."
          confirmLabel="Remove"
          onClose={() => setPendingDelete(null)}
          onConfirm={async () => {
            await commentApi.remove(pendingDelete)
            toast.info('Comment removed')
            reload()
          }}
        />
      )}
    </>
  )
}
