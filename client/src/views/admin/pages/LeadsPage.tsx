import { useState } from 'react'
import { useRemote } from '../../../controllers/useRemote'
import { toast } from '../../../controllers/useToastStore'
import { LEAD_STATUSES, leadApi, type LeadStatus } from '../../../models/admin'
import { getErrorMessage } from '../../../services/api'
import { formatDate, whatsappLink } from '../../../utils/format'
import { DataState, PageHeader, Pager, StatusBadge, td, th } from '../components/Parts'

const LIMIT = 20

export default function LeadsPage() {
  const [status, setStatus] = useState<LeadStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [updating, setUpdating] = useState<string | null>(null)
  const { data, error, loading, reload } = useRemote(
    () => leadApi.list({ page, limit: LIMIT, status: status === 'all' ? undefined : status }),
    `leads-${status}-${page}`,
  )

  const change = async (id: string, next: LeadStatus) => {
    setUpdating(id)
    try {
      await leadApi.setStatus(id, next)
      reload()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUpdating(null)
    }
  }

  return (
    <>
      <PageHeader title="Leads" subtitle="Customers who were sent to WhatsApp, and what they were looking at. Mark each one as you follow up." />

      <div className="mt-8 flex gap-2 overflow-x-auto border-y border-ink/10 py-4" role="group" aria-label="Filter by status">
        {(['all', ...LEAD_STATUSES] as const).map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1) }}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm capitalize transition ${status === s ? 'bg-ink text-white' : 'border border-ink/15 hover:bg-white'}`}>
            {s}
          </button>
        ))}
      </div>

      <DataState loading={loading} error={error} empty={!data || data.data.length === 0}
        emptyText={status === 'all' ? 'No one has started a WhatsApp chat yet.' : `No ${status} leads.`} onRetry={reload}>
        {data && (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse">
                <thead>
                  <tr className="border-b border-ink/10">
                    <th className={th}>When</th>
                    <th className={th}>Customer</th>
                    <th className={th}>Interested in</th>
                    <th className={th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((lead) => {
                    const link = whatsappLink(lead.customer?.phone)
                    return (
                      <tr key={lead._id} className="border-b border-ink/10 hover:bg-white/50">
                        <td className={`${td} whitespace-nowrap text-xs text-muted`}>{formatDate(lead.createdAt)}</td>
                        <td className={td}>
                          <p className="font-semibold">{lead.customer?.name ?? 'Deleted customer'}</p>
                          {lead.customer && <p className="text-xs text-muted">{lead.customer.email}</p>}
                          {link && lead.customer?.phone && (
                            <a href={link} target="_blank" rel="noreferrer" className="text-xs text-wa underline underline-offset-4">
                              WhatsApp {lead.customer.phone}
                            </a>
                          )}
                        </td>
                        <td className={td}>
                          {lead.perfumes.length === 0 ? (
                            <span className="text-muted">General enquiry</span>
                          ) : (
                            <ul className="flex flex-wrap gap-1.5">
                              {lead.perfumes.map((p) => (
                                <li key={p._id} className="rounded-full border border-ink/15 px-2.5 py-1 text-xs" title={p.inspiredBy}>
                                  {p.code} {p.spectraName}
                                </li>
                              ))}
                            </ul>
                          )}
                          {lead.note && <p className="mt-2 text-xs italic text-muted">“{lead.note}”</p>}
                          <details className="mt-2 text-xs text-muted">
                            <summary className="cursor-pointer underline underline-offset-4">Message sent</summary>
                            <pre className="mt-2 whitespace-pre-wrap font-sans">{lead.message}</pre>
                          </details>
                        </td>
                        <td className={td}>
                          <StatusBadge status={lead.status} />
                          <label className="mt-2 block">
                            <span className="sr-only">Change status</span>
                            <select value={lead.status} disabled={updating === lead._id} onChange={(e) => change(lead._id, e.target.value as LeadStatus)}
                              className="border-b border-ink/25 bg-transparent py-1 text-xs capitalize outline-none">
                              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </label>
                        </td>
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
    </>
  )
}
