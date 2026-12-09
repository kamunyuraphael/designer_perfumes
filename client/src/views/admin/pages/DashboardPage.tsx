import { Link } from 'react-router-dom'
import { useCatalogStore } from '../../../controllers/useCatalogStore'
import { useRemote } from '../../../controllers/useRemote'
import { customerApi, insightsApi, leadApi } from '../../../models/admin'
import { formatDate } from '../../../utils/format'
import { DataState, PageHeader, StatusBadge } from '../components/Parts'

function Stat({ label, value, hint, to }: { label: string; value: string | number; hint?: string; to: string }) {
  return (
    <Link to={to} className="group border border-ink/10 bg-white/50 p-6 transition hover:border-burgundy hover:bg-white">
      <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-faint">{label}</p>
      <p className="mt-3 font-display text-5xl tracking-[-.03em] group-hover:text-burgundy">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </Link>
  )
}

export default function DashboardPage() {
  const perfumes = useCatalogStore((s) => s.perfumes)
  const { data, error, loading, reload } = useRemote(async () => {
    const [recent, fresh, customers, popular] = await Promise.all([
      leadApi.list({ page: 1, limit: 5 }),
      leadApi.list({ page: 1, limit: 1, status: 'new' }),
      customerApi.list({ page: 1, limit: 1 }),
      insightsApi.popular(),
    ])
    return { recent, newLeads: fresh.total, customers: customers.total, popular }
  }, 'dashboard')

  const outOfStock = perfumes.filter((p) => !p.inStock).length

  return (
    <>
      <PageHeader title="Overview" subtitle="What needs your attention today." />
      <DataState loading={loading} error={error} empty={!data} onRetry={reload}>
        {data && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="New leads" value={data.newLeads} hint="Waiting for a first reply" to="/admin/leads" />
              <Stat label="Scents" value={perfumes.length} hint={outOfStock ? `${outOfStock} out of stock` : 'All in stock'} to="/admin/catalog" />
              <Stat label="Customers" value={data.customers} hint="Signed up to chat" to="/admin/customers" />
              <Stat label="Quiz takers" value={data.popular.total} hint="Scent finder results" to="/admin/insights" />
            </div>

            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
              <section className="min-w-0">
                <div className="flex items-end justify-between">
                  <h2 className="font-display text-3xl">Latest leads</h2>
                  <Link to="/admin/leads" className="text-sm underline underline-offset-4">View all</Link>
                </div>
                {data.recent.data.length === 0 ? (
                  <p className="mt-4 border border-dashed border-ink/20 p-8 text-center text-sm text-muted">
                    No one has started a WhatsApp chat yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                    {data.recent.data.map((lead) => (
                      <li key={lead._id} className="flex items-center justify-between gap-4 py-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{lead.customer?.name ?? 'Deleted customer'}</p>
                          <p className="truncate text-xs text-muted">
                            {lead.perfumes.length ? lead.perfumes.map((p) => p.spectraName).join(', ') : 'General enquiry'} · {formatDate(lead.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={lead.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="min-w-0">
                <h2 className="font-display text-3xl">Most recommended</h2>
                {data.popular.topRecommended.length === 0 ? (
                  <p className="mt-4 border border-dashed border-ink/20 p-8 text-center text-sm text-muted">Nobody has taken the quiz yet.</p>
                ) : (
                  <ol className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
                    {data.popular.topRecommended.map((p, i) => (
                      <li key={p.code} className="flex items-center gap-4 py-4 text-sm">
                        <span className="w-5 font-display text-xl text-faint">{i + 1}</span>
                        <Link to={`/perfume/${p.code}`} className="flex-1 hover:text-burgundy">
                          {p.spectraName} <span className="text-xs text-faint">S. {p.code}</span>
                        </Link>
                        <span className="text-xs text-muted">{p.count}×</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          </>
        )}
      </DataState>
    </>
  )
}
