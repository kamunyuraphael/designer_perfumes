import type { LeadStatus } from '../../../models/admin'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-display text-4xl tracking-[-.03em] md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  )
}

// Loading, error and empty states shared by every admin list
export function DataState({
  loading,
  error,
  empty,
  emptyText,
  onRetry,
  children,
}: {
  loading: boolean
  error?: string
  empty?: boolean
  emptyText?: string
  onRetry?: () => void
  children: React.ReactNode
}) {
  if (error) {
    return (
      <div role="alert" className="mt-8 border border-burgundy/30 bg-burgundy/5 p-6 text-sm text-burgundy">
        <p>{error}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className="mt-3 underline underline-offset-4">
            Try again
          </button>
        )}
      </div>
    )
  }
  if (loading && empty) {
    return (
      <div className="mt-8 space-y-3" aria-busy="true" aria-label="Loading">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-14" />
        ))}
      </div>
    )
  }
  if (empty) return <p className="mt-10 border border-dashed border-ink/20 p-10 text-center text-sm text-muted">{emptyText ?? 'Nothing here yet.'}</p>
  return <div className={loading ? 'opacity-60 transition-opacity' : ''}>{children}</div>
}

const STATUS_STYLE: Record<LeadStatus, string> = {
  new: 'bg-burgundy text-white',
  contacted: 'bg-gold/20 text-[#7a5030]',
  closed: 'bg-ink/10 text-muted',
}

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.12em] ${STATUS_STYLE[status]}`}>{status}</span>
}

export function Pager({ page, total, limit, onPage }: { page: number; total: number; limit: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit))
  if (pages <= 1) return null
  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
      <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1} className="secondary-button min-h-0 px-4 py-2 disabled:opacity-40">
        Previous
      </button>
      <span className="text-muted">
        Page {page} of {pages} · {total} total
      </span>
      <button type="button" onClick={() => onPage(page + 1)} disabled={page >= pages} className="secondary-button min-h-0 px-4 py-2 disabled:opacity-40">
        Next
      </button>
    </nav>
  )
}

export const th = 'whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[.16em] text-faint'
export const td = 'px-4 py-4 align-top text-sm'
