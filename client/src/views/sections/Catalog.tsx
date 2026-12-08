import { useMemo, useState } from 'react'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import { FAMILIES, GENDERS, type Gender, type ScentFamily } from '../../models/perfume'
import { FAMILY_LABEL } from '../../utils/scent'
import Icon from '../components/Icon'
import PerfumeCard from '../components/PerfumeCard'

type FamilyFilter = ScentFamily | 'All'
type GenderFilter = Gender | 'All'

function CardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton h-[440px] max-sm:h-[380px]" />
      <div className="skeleton mt-5 h-3 w-24" />
      <div className="skeleton mt-3 h-8 w-48" />
      <div className="skeleton mt-3 h-3 w-40" />
    </div>
  )
}

export default function Catalog() {
  const perfumes = useCatalogStore((s) => s.perfumes)
  const status = useCatalogStore((s) => s.status)
  const error = useCatalogStore((s) => s.error)
  const load = useCatalogStore((s) => s.load)

  const [family, setFamily] = useState<FamilyFilter>('All')
  const [gender, setGender] = useState<GenderFilter>('All')
  const [search, setSearch] = useState('')

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return perfumes.filter((p) => {
      if (family !== 'All' && p.family !== family) return false
      // Choosing Men or Women also shows unisex scents, as they suit anyone
      if (gender !== 'All' && p.gender !== gender && p.gender !== 'Unisex') return false
      if (!term) return true
      return [p.code, p.spectraName, p.inspiredBy, ...p.notes.top, ...p.notes.heart, ...p.notes.base]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
  }, [perfumes, family, gender, search])

  const clearFilters = () => {
    setFamily('All')
    setGender('All')
    setSearch('')
  }

  return (
    <section id="catalog" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 py-20 md:px-10 lg:px-16 lg:py-28">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">The scent wardrobe</p>
          <h2 className="mt-5 font-display text-5xl tracking-[-.04em] md:text-7xl">Meet your match.</h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-muted md:text-right">
          Discover scents inspired by icons you love, each reimagined for everyday rituals and spontaneous moments.
        </p>
      </div>

      <div className="mt-10 flex flex-col gap-4 border-y border-ink/10 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Filter by scent family">
          {(['All', ...FAMILIES] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFamily(item)}
              aria-pressed={family === item}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm transition ${
                family === item ? 'bg-ink text-white' : 'border border-ink/15 hover:bg-white'
              }`}
            >
              {item === 'All' ? 'All scents' : FAMILY_LABEL[item]}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Filter by gender</span>
            <select
              value={gender}
              onChange={(event) => setGender(event.target.value as GenderFilter)}
              className="border-b border-ink/25 bg-transparent py-2 pr-4 text-sm outline-none"
            >
              <option value="All">For everyone</option>
              {GENDERS.filter((g) => g !== 'Unisex').map((g) => (
                <option key={g} value={g}>
                  {g === 'Men' ? 'For him' : 'For her'}
                </option>
              ))}
              <option value="Unisex">Unisex</option>
            </select>
          </label>
          <label className="flex min-w-[240px] items-center gap-2 border-b border-ink/25 py-2">
            <Icon name="search" className="h-4 w-4 text-[#766b69]" />
            <span className="sr-only">Search scents</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, number or note"
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#8c817f]"
            />
          </label>
        </div>
      </div>

      {status === 'error' ? (
        <div className="py-24 text-center" role="alert">
          <p className="font-display text-3xl">We could not load the scents.</p>
          <p className="mt-3 text-sm text-muted">{error}</p>
          <button type="button" onClick={() => load(true)} className="primary-button mt-6">
            Try again
          </button>
        </div>
      ) : status !== 'ready' ? (
        <div className="mt-9 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">No scents found.</p>
          <button type="button" onClick={clearFilters} className="mt-4 text-sm underline underline-offset-4">
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-muted" aria-live="polite">
            Showing {visible.length} of {perfumes.length} scents
          </p>
          <div className="mt-6 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((perfume) => (
              <PerfumeCard key={perfume.code} perfume={perfume} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
