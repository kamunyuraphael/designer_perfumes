import { Link } from 'react-router-dom'
import heroImage from 'https://res.cloudinary.com/iprdnhzp/image/upload/v1796997300/perfume.hero_pfszah.jpg'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import { FAMILY_LABEL } from '../../utils/scent'
import Icon from '../components/Icon'
import SaveButton from '../components/SaveButton'

export default function Hero() {
  const perfumes = useCatalogStore((s) => s.perfumes)
  // "This week's muse" is the first featured scent, otherwise the first one in stock
  const muse = perfumes.find((p) => p.featured && p.inStock) ?? perfumes.find((p) => p.inStock)

  return (
    <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-8 md:px-10 md:py-12 lg:grid-cols-[1.02fr_.98fr] lg:px-16 lg:py-16">
      <div className="flex flex-col justify-center py-5 lg:pr-12">
        <div className="eyebrow">
          <Icon name="sparkle" className="h-4 w-4" /> Pocket-sized. Unforgettable.
        </div>
        <h1 className="mt-7 max-w-[720px] font-display text-[clamp(3.5rem,7vw,7.4rem)] leading-[.83] tracking-[-.055em]">
          Find the scent that feels <em className="font-normal text-burgundy">like you.</em>
        </h1>
        <p className="mt-8 max-w-xl text-base leading-7 text-[#5f5554] md:text-lg">
          Designer-inspired fragrances, curated in a perfectly portable 18ml bottle. Explore your next signature scent,
          without the guesswork.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/#catalog" className="primary-button">
            Explore the collection <Icon name="arrow" />
          </Link>
          <Link to="/#finder" className="secondary-button">
            <Icon name="sparkle" /> Find my scent
          </Link>
        </div>
        <ul className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ink/10 pt-6 text-xs uppercase tracking-[.14em] text-[#716665]">
          {['Long-lasting', 'Travel-friendly', 'Personal guidance'].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Icon name="check" className="h-4 w-4 text-burgundy" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative min-h-[520px] overflow-hidden rounded-[2px] bg-[#d9c5aa] lg:min-h-[680px]">
        <img
          src={heroImage}
          alt="Pocket perfume bottle styled with burgundy silk and rose petals"
          className="h-full w-full object-cover"
          fetchPriority="high"
        />
        {muse && (
          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 bg-cream/90 p-5 backdrop-blur-md md:inset-x-7 md:bottom-7 md:p-6">
            <Link to={`/perfume/${muse.code}`} className="group">
              <p className="text-[10px] uppercase tracking-[.22em] text-[#7b6b68]">This week&apos;s muse</p>
              <p className="mt-2 font-display text-2xl group-hover:text-burgundy">{muse.spectraName}</p>
              <p className="mt-1 text-sm text-muted">
                {FAMILY_LABEL[muse.family]} · {muse.notes.base[0] ?? muse.notes.top[0]}
              </p>
            </Link>
            <SaveButton code={muse.code} name={muse.spectraName} className="h-11 w-11 shrink-0 border-ink/20" />
          </div>
        )}
      </div>
    </section>
  )
}
