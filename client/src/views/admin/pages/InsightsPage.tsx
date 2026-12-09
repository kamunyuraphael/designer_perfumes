import { useRemote } from '../../../controllers/useRemote'
import { insightsApi } from '../../../models/admin'
import { formatDate } from '../../../utils/format'
import { FAMILY_LABEL } from '../../../utils/scent'
import type { ScentFamily } from '../../../models/perfume'
import { DataState, PageHeader, td, th } from '../components/Parts'

function Bars({ title, rows, label }: { title: string; rows: { value: string; count: number }[]; label?: (value: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      <ul className="mt-4 space-y-3">
        {rows.map((r) => (
          <li key={r.value}>
            <div className="flex justify-between text-sm">
              <span>{label ? label(r.value) : r.value}</span>
              <span className="text-muted">{r.count}</span>
            </div>
            <div className="mt-1 h-2 bg-ink/10" role="presentation">
              <div className="h-full bg-burgundy" style={{ width: `${(r.count / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function InsightsPage() {
  const { data, error, loading, reload } = useRemote(async () => {
    const [popular, recent] = await Promise.all([insightsApi.popular(), insightsApi.recent()])
    return { popular, recent }
  }, 'insights')

  return (
    <>
      <PageHeader title="Quiz insights" subtitle="What visitors ask the scent finder for. Use it to decide what to stock." />
      <DataState loading={loading} error={error} empty={!data || data.popular.total === 0} emptyText="Nobody has taken the scent finder yet. Insights appear here after the first quiz." onRetry={reload}>
        {data && (
          <>
            <p className="mt-8 text-sm text-muted">{data.popular.total} quiz results in total</p>
            <div className="mt-6 grid gap-10 md:grid-cols-3">
              <Bars title="Scent families" rows={data.popular.byFamily} label={(v) => FAMILY_LABEL[v as ScentFamily] ?? v} />
              <Bars title="Occasions" rows={data.popular.byOccasion} />
              <Bars title="Who it is for" rows={data.popular.byGender} />
            </div>

            <h2 className="mt-14 font-display text-3xl">Most recommended</h2>
            <ol className="mt-4 divide-y divide-ink/10 border-y border-ink/10">
              {data.popular.topRecommended.map((p, i) => (
                <li key={p.code} className="flex items-center gap-4 py-3 text-sm">
                  <span className="w-5 font-display text-xl text-faint">{i + 1}</span>
                  <span className="flex-1">{p.spectraName} <span className="text-xs text-faint">S. {p.code}</span></span>
                  <span className="text-xs text-muted">recommended {p.count}×</span>
                </li>
              ))}
            </ol>

            <h2 className="mt-14 font-display text-3xl">Recent results</h2>
            <div className="relative mt-4 overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse">
                <thead>
                  <tr className="border-b border-ink/10">
                    <th className={th}>When</th>
                    <th className={th}>Answers</th>
                    <th className={th}>Matched</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((c) => (
                    <tr key={c._id} className="border-b border-ink/10">
                      <td className={`${td} whitespace-nowrap text-xs text-muted`}>{formatDate(c.createdAt)}</td>
                      <td className={td}>{FAMILY_LABEL[c.answers.family]} · {c.answers.gender} · {c.answers.occasion}</td>
                      <td className={`${td} text-xs text-muted`}>{c.matchedPerfumes.map((p) => `${p.code} ${p.spectraName}`).join(', ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </DataState>
    </>
  )
}
