import { useEffect, useRef } from 'react'
import { countdownText, useCountdown } from '../../controllers/useCountdown'
import { usePricingStore } from '../../controllers/usePricingStore'
import { formatKES } from '../../utils/format'

// Slim strip above the header while an offer runs, with a live countdown when it has an end date
export default function OfferBanner() {
  const pricing = usePricingStore((s) => s.pricing)
  const load = usePricingStore((s) => s.load)
  const promo = pricing?.promo ?? null
  const countdown = useCountdown(promo?.endsAt)
  const reloaded = useRef<string | null>(null)

  // When the clock reaches the end, ask the server once so every price goes back to normal
  const finished = Boolean(countdown?.done)
  useEffect(() => {
    if (finished && promo?.endsAt && reloaded.current !== promo.endsAt) {
      reloaded.current = promo.endsAt
      void load(true)
    }
  }, [finished, promo?.endsAt, load])

  if (!promo || !pricing || finished) return null

  const deals = (['Gold', 'White'] as const).flatMap((line) => {
    const sale = pricing.lines[line].salePrice
    return sale === null ? [] : [`${line}\u00a0${formatKES(sale).replace(' ', '\u00a0')}`]
  })

  return (
    <div className="bg-burgundy px-5 py-2 text-center text-xs text-white md:text-sm" role="status">
      <span className="font-semibold uppercase tracking-[.14em]">{promo.label}</span>
      {deals.length > 0 && <span className="mx-2 opacity-60">·</span>}
      {deals.join(' · ')}
      {countdown && (
        <>
          <span className="mx-2 opacity-60">·</span>
          <span>
            ends in <time className="font-semibold tabular-nums">{countdownText(countdown)}</time>
          </span>
        </>
      )}
    </div>
  )
}

// "Ends in 29d 04h 12m 08s" next to a price
export function OfferEnds({ className = '' }: { className?: string }) {
  const endsAt = usePricingStore((s) => s.pricing?.promo?.endsAt)
  const countdown = useCountdown(endsAt)
  if (!countdown || countdown.done) return null
  return (
    <p className={`text-xs text-muted ${className}`}>
      Offer ends in <span className="font-semibold tabular-nums text-burgundy">{countdownText(countdown)}</span>
    </p>
  )
}
