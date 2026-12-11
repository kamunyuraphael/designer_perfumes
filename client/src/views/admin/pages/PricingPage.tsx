import { useState, type FormEvent } from 'react'
import { usePricingStore } from '../../../controllers/usePricingStore'
import { useRemote } from '../../../controllers/useRemote'
import { toast } from '../../../controllers/useToastStore'
import { LINES as PERFUME_LINES, type PerfumeLine } from '../../../models/perfume'
import { pricingApi, type PricingSettings } from '../../../models/pricing'
import { getErrorMessage } from '../../../services/api'
import { DataState, PageHeader } from '../components/Parts'

type Draft = {
  prices: Record<PerfumeLine, string>
  promo: { active: boolean; label: string; prices: Record<PerfumeLine, string>; endsAt: string }
}

const toText = (n: number | null) => (n === null ? '' : String(n))
const toNumber = (s: string): number | null => (s.trim() === '' ? null : Number(s))
const lineMap = (f: (line: PerfumeLine) => string) => Object.fromEntries(PERFUME_LINES.map((l) => [l, f(l)])) as Record<PerfumeLine, string>

// The server stores the end of the day in Nairobi time; the date picker needs just the day
const nairobiDay = (iso: string | null): string =>
  iso ? new Date(new Date(iso).getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10) : ''

const toDraft = (s: PricingSettings): Draft => ({
  prices: lineMap((l) => toText(s.prices[l])),
  promo: { active: s.promo.active, label: s.promo.label, prices: lineMap((l) => toText(s.promo.prices[l])), endsAt: nairobiDay(s.promo.endsAt) },
})

const toSettings = (d: Draft): PricingSettings => ({
  prices: Object.fromEntries(PERFUME_LINES.map((l) => [l, toNumber(d.prices[l])])) as PricingSettings['prices'],
  promo: {
    active: d.promo.active,
    label: d.promo.label,
    prices: Object.fromEntries(PERFUME_LINES.map((l) => [l, toNumber(d.promo.prices[l])])) as PricingSettings['promo']['prices'],
    endsAt: d.promo.endsAt || null,
  },
})

export default function PricingPage() {
  const { data, error, loading, reload } = useRemote(() => pricingApi.getSettings(), 'pricing')
  return (
    <>
      <PageHeader title="Prices" subtitle="One price per collection, in Kenyan shillings. Leave a price empty if a collection has none yet and the shop will not show one." />
      <DataState loading={loading} error={error} empty={!data} onRetry={reload}>
        {data && <PricingForm initial={data} />}
      </DataState>
    </>
  )
}

// Mounted once the saved settings have loaded, so the form starts filled in
function PricingForm({ initial }: { initial: PricingSettings }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial))
  const [saving, setSaving] = useState(false)
  const loadPricing = usePricingStore((s) => s.load)

  const save = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      // The server expects the date as the end of that day, so send it through unchanged
      const saved = await pricingApi.save(toSettings(draft))
      setDraft(toDraft(saved))
      await loadPricing(true)
      toast.info('Prices saved. The shop shows them now.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const input = 'field w-full'
  return (
          <form onSubmit={save} className="mt-8 max-w-3xl space-y-10">
            <fieldset>
              <legend className="eyebrow">Regular prices</legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {PERFUME_LINES.map((line) => (
                  <label key={line} className="block text-sm">
                    <span className="text-muted">{line} collection (KES)</span>
                    <input inputMode="numeric" pattern="[0-9]*" value={draft.prices[line]} placeholder="No price" className={input}
                      onChange={(e) => setDraft({ ...draft, prices: { ...draft.prices, [line]: e.target.value } })} />
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="eyebrow">Offer</legend>
              <label className="mt-4 flex items-center gap-3 text-sm">
                <input type="checkbox" checked={draft.promo.active} onChange={(e) => setDraft({ ...draft, promo: { ...draft.promo, active: e.target.checked } })} />
                Offer is running
              </label>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="text-muted">Offer name (shown on the shop)</span>
                  <input value={draft.promo.label} maxLength={40} className={input} onChange={(e) => setDraft({ ...draft, promo: { ...draft.promo, label: e.target.value } })} />
                </label>
                <label className="block text-sm">
                  <span className="text-muted">Last day (empty = until you switch it off)</span>
                  <input type="date" value={draft.promo.endsAt} className={input} onChange={(e) => setDraft({ ...draft, promo: { ...draft.promo, endsAt: e.target.value } })} />
                </label>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {PERFUME_LINES.map((line) => (
                  <label key={line} className="block text-sm">
                    <span className="text-muted">{line} offer price (KES)</span>
                    <input inputMode="numeric" pattern="[0-9]*" value={draft.promo.prices[line]} placeholder="No offer" className={input}
                      onChange={(e) => setDraft({ ...draft, promo: { ...draft.promo, prices: { ...draft.promo.prices, [line]: e.target.value } } })} />
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs text-faint">An offer price must be lower than the regular price. When the last day has passed, the offer disappears by itself at midnight.</p>
            </fieldset>

            <button type="submit" disabled={saving} className="primary-button">
              {saving ? 'Saving…' : 'Save prices'}
            </button>
          </form>
  )
}
