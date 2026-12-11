import { usePricingStore } from '../../controllers/usePricingStore'
import type { PerfumeLine } from '../../models/perfume'
import { formatKES } from '../../utils/format'

interface Props {
  line: PerfumeLine
  size?: 'sm' | 'lg'
  className?: string
}

// KES 1,200 for the line, or the offer price with the normal price crossed out while an offer runs.
// Nothing is shown for a line without a price, so the shop never displays a wrong number.
export default function PriceTag({ line, size = 'sm', className = '' }: Props) {
  const pricing = usePricingStore((s) => s.pricing)
  const entry = pricing?.lines[line]
  if (!entry || entry.price === null) return null

  const big = size === 'lg'
  if (entry.salePrice !== null) {
    return (
      <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
        <span className="sr-only">Offer price</span>
        <span className={`font-semibold text-burgundy ${big ? 'text-3xl' : 'text-base'}`}>{formatKES(entry.salePrice)}</span>
        <span className="sr-only">instead of</span>
        <s className={`text-faint ${big ? 'text-lg' : 'text-xs'}`}>{formatKES(entry.price)}</s>
      </p>
    )
  }
  return <p className={`font-semibold ${big ? 'text-3xl' : 'text-base'} ${className}`}>{formatKES(entry.price)}</p>
}

// "Christmas offer · until 31 Dec" pill, shown only while an offer runs
export function PromoBadge({ className = '' }: { className?: string }) {
  const promo = usePricingStore((s) => s.pricing?.promo)
  if (!promo) return null
  return (
    <span className={`inline-flex items-center rounded-full bg-burgundy px-3 py-1 text-[10px] font-semibold uppercase tracking-[.12em] text-white ${className}`}>
      {promo.label}
    </span>
  )
}
