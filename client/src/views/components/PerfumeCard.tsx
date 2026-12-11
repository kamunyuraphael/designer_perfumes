import { Link } from 'react-router-dom'
import type { Perfume } from '../../models/perfume'
import { FAMILY_LABEL, codeLabel, notesSummary, stockLabel } from '../../utils/scent'
import PerfumePicture from './PerfumePicture'
import PriceTag from './PriceTag'
import SaveButton from './SaveButton'

export default function PerfumeCard({ perfume }: { perfume: Perfume }) {
  return (
    <article className="group">
      <div className="relative overflow-hidden">
        <Link to={`/perfume/${perfume.code}`} aria-label={`View ${perfume.spectraName}`} tabIndex={-1}>
          <PerfumePicture perfume={perfume} />
        </Link>
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.12em] ${
            perfume.inStock ? 'bg-cream/90 text-leaf' : 'bg-burgundy text-white'
          }`}
        >
          {stockLabel(perfume.inStock)}
        </span>
        <SaveButton code={perfume.code} name={perfume.spectraName} className="absolute right-4 top-4" />
      </div>
      <div className="pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[.2em] text-faint">
              {codeLabel(perfume.code)} · {perfume.gender}
            </p>
            <h3 className="mt-2 font-display text-3xl tracking-[-.02em]">
              <Link to={`/perfume/${perfume.code}`} className="hover:text-burgundy">
                {perfume.spectraName}
              </Link>
            </h3>
          </div>
          <span className="mt-1 shrink-0 rounded-full border border-ink/15 px-2.5 py-1 text-[10px]">
            {FAMILY_LABEL[perfume.family]}
          </span>
        </div>
        <p className="mt-3 text-sm text-muted">
          Inspired by <em>{perfume.inspiredBy}</em>
        </p>
        <p className="mt-2 text-xs tracking-wide text-faint">{notesSummary(perfume)}</p>
        <PriceTag line={perfume.line} className="mt-3" />
      </div>
    </article>
  )
}
