import { useState, type FormEvent } from 'react'
import { perfumeAdminApi } from '../../../models/admin'
import { FAMILIES, GENDERS, LINES, OCCASIONS, type Occasion, type Perfume } from '../../../models/perfume'
import { getErrorMessage } from '../../../services/api'
import { splitList } from '../../../utils/format'
import Modal from '../components/Modal'

interface Props {
  perfume?: Perfume
  onSaved: (perfume: Perfume) => void
  onClose: () => void
}

const join = (list: string[]) => list.join(', ')

export default function PerfumeForm({ perfume, onSaved, onClose }: Props) {
  const editing = Boolean(perfume)
  const [form, setForm] = useState({
    code: perfume?.code ?? '',
    spectraName: perfume?.spectraName ?? '',
    line: perfume?.line ?? 'Standard',
    inspiredBy: perfume?.inspiredBy ?? '',
    gender: perfume?.gender ?? 'Unisex',
    family: perfume?.family ?? FAMILIES[0],
    occasion: perfume?.occasion ?? ([] as Occasion[]),
    top: join(perfume?.notes.top ?? []),
    heart: join(perfume?.notes.heart ?? []),
    base: join(perfume?.notes.base ?? []),
    description: perfume?.description ?? '',
    inStock: perfume?.inStock ?? true,
    featured: perfume?.featured ?? false,
  })
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const text = (key: 'code' | 'spectraName' | 'inspiredBy' | 'top' | 'heart' | 'base') => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  })
  const toggleOccasion = (o: Occasion) =>
    setForm((f) => ({ ...f, occasion: f.occasion.includes(o) ? f.occasion.filter((x) => x !== o) : [...f.occasion, o] }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (form.occasion.length === 0) {
      setError('Pick at least one occasion.')
      return
    }
    setBusy(true)
    const payload = {
      spectraName: form.spectraName.trim(),
      line: form.line,
      inspiredBy: form.inspiredBy.trim(),
      gender: form.gender,
      family: form.family,
      occasion: form.occasion,
      notes: { top: splitList(form.top), heart: splitList(form.heart), base: splitList(form.base) },
      description: form.description.trim(),
      inStock: form.inStock,
      featured: form.featured,
    }
    try {
      // The code is the perfume's identity (shortlists and chats refer to it), so it is fixed after creation
      const saved = perfume
        ? await perfumeAdminApi.update(perfume.code, payload)
        : await perfumeAdminApi.create({ ...payload, code: form.code.trim() })
      onSaved(saved)
    } catch (err) {
      setError(getErrorMessage(err))
      setBusy(false)
    }
  }

  const select = 'field appearance-none'

  return (
    <Modal title={editing ? `Edit ${perfume?.spectraName}` : 'Add a scent'} onClose={onClose} wide>
      <form onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="f-code" className="eyebrow">Spectra number</label>
            <input id="f-code" required pattern="\d{3}" maxLength={3} inputMode="numeric" placeholder="057" disabled={editing} {...text('code')} className="field mt-2 disabled:opacity-60" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="f-name" className="eyebrow">Name</label>
            <input id="f-name" required {...text('spectraName')} className="field mt-2" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="f-insp" className="eyebrow">Inspired by</label>
            <input id="f-insp" required placeholder="Tom Ford - Oud Wood" {...text('inspiredBy')} className="field mt-2" />
          </div>
          <div>
            <label htmlFor="f-line" className="eyebrow">Line</label>
            <select id="f-line" value={form.line} onChange={(e) => setForm((f) => ({ ...f, line: e.target.value as typeof f.line }))} className={`${select} mt-2`}>
              {LINES.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-gender" className="eyebrow">Gender</label>
            <select id="f-gender" value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value as typeof f.gender }))} className={`${select} mt-2`}>
              {GENDERS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="f-family" className="eyebrow">Scent family</label>
            <select id="f-family" value={form.family} onChange={(e) => setForm((f) => ({ ...f, family: e.target.value as typeof f.family }))} className={`${select} mt-2`}>
              {FAMILIES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="eyebrow">Best for</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <button key={o} type="button" aria-pressed={form.occasion.includes(o)} onClick={() => toggleOccasion(o)}
                className={`rounded-full px-4 py-2 text-sm transition ${form.occasion.includes(o) ? 'bg-ink text-white' : 'border border-ink/15 hover:bg-white'}`}>
                {o}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="f-top" className="eyebrow">Top notes</label>
            <input id="f-top" placeholder="Bergamot, Pepper" {...text('top')} className="field mt-2" />
          </div>
          <div>
            <label htmlFor="f-heart" className="eyebrow">Heart notes</label>
            <input id="f-heart" placeholder="Rose, Oud" {...text('heart')} className="field mt-2" />
          </div>
          <div>
            <label htmlFor="f-base" className="eyebrow">Base notes</label>
            <input id="f-base" placeholder="Amber, Musk" {...text('base')} className="field mt-2" />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">Separate notes with commas.</p>

        <div className="mt-6">
          <label htmlFor="f-desc" className="eyebrow">Description</label>
          <textarea id="f-desc" required maxLength={400} rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="field mt-2 resize-none" />
          <p className="mt-1 text-right text-xs text-muted">{form.description.length}/400</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-8 text-sm">
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={form.inStock} onChange={(e) => setForm((f) => ({ ...f, inStock: e.target.checked }))} className="h-4 w-4 accent-burgundy" />
            In stock
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-burgundy" />
            Featured (shown first, and as the weekly muse)
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-5 border-l-2 border-burgundy bg-burgundy/5 px-4 py-3 text-sm text-burgundy">
            {error}
          </p>
        )}
        <div className="mt-7 flex gap-3">
          <button type="submit" disabled={busy} className="primary-button">
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add scent'}
          </button>
          <button type="button" onClick={onClose} className="secondary-button">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}
