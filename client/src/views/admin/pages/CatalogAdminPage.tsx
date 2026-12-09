import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogStore } from '../../../controllers/useCatalogStore'
import { toast } from '../../../controllers/useToastStore'
import { perfumeAdminApi } from '../../../models/admin'
import type { Perfume } from '../../../models/perfume'
import { getErrorMessage } from '../../../services/api'
import { FAMILY_LABEL } from '../../../utils/scent'
import PerfumeThumb from '../../components/PerfumeThumb'
import ConfirmDialog from '../components/ConfirmDialog'
import { DataState, PageHeader, td, th } from '../components/Parts'
import PerfumeForm from './PerfumeForm'

type StockFilter = 'all' | 'in' | 'out'

export default function CatalogAdminPage() {
  const perfumes = useCatalogStore((s) => s.perfumes)
  const status = useCatalogStore((s) => s.status)
  const error = useCatalogStore((s) => s.error)
  const load = useCatalogStore((s) => s.load)
  const upsert = useCatalogStore((s) => s.upsert)
  const drop = useCatalogStore((s) => s.drop)

  const [search, setSearch] = useState('')
  const [stock, setStock] = useState<StockFilter>('all')
  const [editing, setEditing] = useState<Perfume | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Perfume | null>(null)
  const [busyCode, setBusyCode] = useState<string | null>(null)

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return perfumes.filter((p) => {
      if (stock === 'in' && !p.inStock) return false
      if (stock === 'out' && p.inStock) return false
      return !term || `${p.code} ${p.spectraName} ${p.inspiredBy}`.toLowerCase().includes(term)
    })
  }, [perfumes, search, stock])

  const flip = async (perfume: Perfume, field: 'inStock' | 'featured') => {
    setBusyCode(perfume.code)
    try {
      upsert(await perfumeAdminApi.update(perfume.code, { [field]: !perfume[field] }))
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusyCode(null)
    }
  }

  const outCount = perfumes.filter((p) => !p.inStock).length

  return (
    <>
      <PageHeader
        title="Catalog"
        subtitle={`${perfumes.length} scents${outCount ? `, ${outCount} out of stock` : ''}. Changes go live on the shop straight away.`}
        actions={<button type="button" onClick={() => setEditing('new')} className="primary-button">Add a scent</button>}
      />

      <div className="mt-8 flex flex-col gap-4 border-y border-ink/10 py-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-w-[260px] items-center gap-2 border-b border-ink/25 py-2">
          <span className="sr-only">Search the catalog</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, number or designer" className="w-full bg-transparent text-sm outline-none placeholder:text-[#8c817f]" />
        </label>
        <div className="flex gap-2" role="group" aria-label="Filter by stock">
          {([['all', 'All'], ['in', 'In stock'], ['out', 'Out of stock']] as const).map(([value, label]) => (
            <button key={value} type="button" onClick={() => setStock(value)} aria-pressed={stock === value}
              className={`rounded-full px-4 py-2 text-sm transition ${stock === value ? 'bg-ink text-white' : 'border border-ink/15 hover:bg-white'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <DataState
        loading={status === 'loading' || status === 'idle'}
        error={status === 'error' ? (error ?? 'Could not load the catalog.') : undefined}
        empty={visible.length === 0}
        emptyText={perfumes.length === 0 ? 'The catalog is empty. Add your first scent, or run the seed script on the server.' : 'No scents match those filters.'}
        onRetry={() => void load(true)}
      >
        <div className="relative overflow-x-auto">
          <table className="mt-2 w-full min-w-[760px] border-collapse">
            <thead>
              <tr className="border-b border-ink/10">
                <th className={th}>No.</th>
                <th className={th}>Scent</th>
                <th className={th}>Type</th>
                <th className={th}>In stock</th>
                <th className={th}>Featured</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.code} className="border-b border-ink/10 hover:bg-white/50">
                  <td className={`${td} font-display text-xl`}>{p.code}</td>
                  <td className={td}>
                    <div className="flex items-center gap-3">
                      <PerfumeThumb perfume={p} size={48} />
                      <div>
                        <Link to={`/perfume/${p.code}`} className="font-semibold hover:text-burgundy">{p.spectraName}</Link>
                        <p className="text-xs text-muted">{p.inspiredBy}</p>
                        {(p.images?.length ?? 0) === 0 && <p className="mt-0.5 text-[10px] uppercase tracking-[.12em] text-gold">No photo yet</p>}
                      </div>
                    </div>
                  </td>
                  <td className={`${td} text-xs text-muted`}>
                    {p.line} · {p.gender}
                    <br />
                    {FAMILY_LABEL[p.family]}
                  </td>
                  <td className={td}>
                    <Switch label={`${p.spectraName} in stock`} on={p.inStock} disabled={busyCode === p.code} onClick={() => flip(p, 'inStock')} />
                  </td>
                  <td className={td}>
                    <Switch label={`${p.spectraName} featured`} on={p.featured} disabled={busyCode === p.code} onClick={() => flip(p, 'featured')} />
                  </td>
                  <td className={`${td} whitespace-nowrap text-right`}>
                    <button type="button" onClick={() => setEditing(p)} className="text-sm underline underline-offset-4">Edit</button>
                    <button type="button" onClick={() => setDeleting(p)} className="ml-5 text-sm text-burgundy underline underline-offset-4">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>

      {editing && (
        <PerfumeForm
          perfume={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            upsert(saved)
            toast.info(`${saved.spectraName} (${saved.code}) saved.`)
            setEditing(null)
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.spectraName}?`}
          confirmLabel="Delete scent"
          body={<>This removes <strong className="text-ink">{deleting.spectraName} (S. {deleting.code})</strong> from the shop for good. If it is only sold out, switch off <em>In stock</em> instead so customers can still see it.</>}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await perfumeAdminApi.remove(deleting.code)
            drop(deleting.code)
            toast.info(`${deleting.spectraName} deleted.`)
          }}
        />
      )}
    </>
  )
}

function Switch({ on, label, onClick, disabled }: { on: boolean; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onClick}
      className={`relative h-6 w-11 rounded-full transition disabled:opacity-50 ${on ? 'bg-leaf' : 'bg-ink/25'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
}
