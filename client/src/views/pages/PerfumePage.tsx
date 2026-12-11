import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import { useContactStore } from '../../controllers/useContactStore'
import { useShortlistStore } from '../../controllers/useShortlistStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import { perfumeApi, type Perfume } from '../../models/perfume'
import { imageUrl } from '../../utils/image'
import { FAMILY_LABEL, codeLabel, stockLabel } from '../../utils/scent'
import Icon from '../components/Icon'
import PerfumePicture from '../components/PerfumePicture'
import PerfumeCard from '../components/PerfumeCard'
import { OfferEnds } from '../components/OfferBanner'
import PriceTag, { PromoBadge } from '../components/PriceTag'
import Comments from '../sections/Comments'
import NotFoundPage from './NotFoundPage'

const TIERS = [
  { key: 'top', label: 'Top', hint: 'The first impression' },
  { key: 'heart', label: 'Heart', hint: 'Emerges after a few minutes' },
  { key: 'base', label: 'Base', hint: 'What lingers on your skin' },
] as const

export default function PerfumePage() {
  const { code = '' } = useParams()
  const catalogStatus = useCatalogStore((s) => s.status)
  const fromCatalog = useCatalogStore((s) => s.perfumes.find((p) => p.code === code))
  const all = useCatalogStore((s) => s.perfumes)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const saved = useShortlistStore((s) => s.codes.includes(code))
  const toggle = useShortlistStore((s) => s.toggle)
  const { start, busy } = useWhatsAppChat()
  const [photoIndex, setPhotoIndex] = useState(0)

  // Used when the catalog could not load, so a shared link still opens the right perfume
  const [fetched, setFetched] = useState<{ code: string; perfume: Perfume | null } | null>(null)

  useEffect(() => {
    if (fromCatalog || catalogStatus === 'idle' || catalogStatus === 'loading') return
    let cancelled = false
    perfumeApi
      .get(code)
      .then((perfume) => !cancelled && setFetched({ code, perfume }))
      .catch(() => !cancelled && setFetched({ code, perfume: null }))
    return () => {
      cancelled = true
    }
  }, [code, fromCatalog, catalogStatus])

  const perfume = fromCatalog ?? (fetched?.code === code ? fetched.perfume : undefined)
  const loading = !perfume && (catalogStatus === 'idle' || catalogStatus === 'loading' || fetched?.code !== code)

  if (loading) {
    return (
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-10 md:px-10 lg:grid-cols-2 lg:px-16" aria-busy="true">
        <div className="skeleton h-[560px]" />
        <div className="space-y-4 pt-10">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-16 w-3/4" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    )
  }
  if (!perfume) {
    return <NotFoundPage title="We can't find that scent." body="It may have been retired from the collection." />
  }

  const photos = perfume.images ?? []
  // Moving to another scent keeps the old index, so fall back to the cover when it does not exist there
  const shownIndex = photoIndex < photos.length ? photoIndex : 0

  const similar = all
    .filter((p) => p.code !== perfume.code && p.family === perfume.family)
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, 3)

  return (
    <>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-8 md:px-10 md:py-12 lg:grid-cols-2 lg:gap-16 lg:px-16">
        <div>
          <Link to="/#catalog" className="mb-5 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
            <Icon name="arrowLeft" className="h-4 w-4" /> All scents
          </Link>
          <div className="group">
            <PerfumePicture perfume={perfume} index={shownIndex} className="h-[440px] md:h-[600px]" priority />
          </div>
          {photos.length > 1 && (
            <ul className="mt-3 grid grid-cols-4 gap-3" aria-label="Photos">
              {photos.map((photo, i) => (
                <li key={photo.publicId}>
                  <button
                    type="button"
                    onClick={() => setPhotoIndex(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === shownIndex}
                    className={`block aspect-square w-full overflow-hidden border-2 transition ${i === shownIndex ? 'border-burgundy' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <img src={imageUrl(photo.url, { w: 160, h: 160 })} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col justify-center lg:pt-12">
          <p className="eyebrow">
            {codeLabel(perfume.code)} · {perfume.line} line · {perfume.gender}
          </p>
          <h1 className="mt-5 font-display text-6xl leading-[.9] tracking-[-.04em] md:text-8xl">{perfume.spectraName}</h1>
          <p className="mt-4 text-base text-muted">
            Inspired by <em>{perfume.inspiredBy}</em>
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full bg-ink px-3 py-1.5 text-xs text-white">{FAMILY_LABEL[perfume.family]}</span>
            {perfume.occasion.map((o) => (
              <span key={o} className="rounded-full border border-ink/15 px-3 py-1.5 text-xs">
                {o}
              </span>
            ))}
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                perfume.inStock ? 'bg-leaf/10 text-leaf' : 'bg-burgundy text-white'
              }`}
            >
              {stockLabel(perfume.inStock)}
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
            <PriceTag line={perfume.line} size="lg" />
            <PromoBadge />
          </div>
          <OfferEnds className="mt-1" />
          <p className="mt-1 text-xs text-faint">18ml pocket perfume. Message us on WhatsApp to order.</p>

          <p className="mt-6 max-w-xl text-base leading-7 text-[#5f5554]">{perfume.description}</p>

          <dl className="mt-9 max-w-xl divide-y divide-ink/10 border-y border-ink/10">
            {TIERS.map((tier) => (
              <div key={tier.key} className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                <dt>
                  <span className="font-display text-xl">{tier.label}</span>
                  <span className="mt-0.5 hidden text-[10px] uppercase tracking-[.1em] text-faint sm:block">{tier.hint}</span>
                </dt>
                <dd className="self-center text-sm">{perfume.notes[tier.key].join(' · ') || '—'}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-9 flex flex-wrap gap-3">
            {whatsappAvailable !== false && (
              <button
                type="button"
                disabled={busy}
                onClick={() => start({ perfumeCodes: [perfume.code] })}
                className="primary-button bg-burgundy hover:bg-burgundy-deep"
              >
                <Icon name="whatsapp" /> {busy ? 'Opening WhatsApp…' : 'Ask about this scent'}
              </button>
            )}
            <button type="button" onClick={() => toggle(perfume.code)} aria-pressed={saved} className="secondary-button">
              <Icon name={saved ? 'check' : 'bookmark'} /> {saved ? 'Saved to shortlist' : 'Save to shortlist'}
            </button>
          </div>
        </div>
      </div>

      <Comments code={perfume.code} />

      {similar.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 md:px-10 lg:px-16">
          <p className="eyebrow">If you like this</p>
          <h2 className="mt-4 font-display text-4xl tracking-[-.03em] md:text-5xl">More {FAMILY_LABEL[perfume.family].toLowerCase()} scents.</h2>
          <div className="mt-9 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p) => (
              <PerfumeCard key={p.code} perfume={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
