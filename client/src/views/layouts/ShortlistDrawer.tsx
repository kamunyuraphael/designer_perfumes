import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import { useAuthStore } from '../../controllers/useAuthStore'
import { useContactStore } from '../../controllers/useContactStore'
import { useQuizStore } from '../../controllers/useQuizStore'
import { MAX_SHORTLIST, useShortlistStore } from '../../controllers/useShortlistStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import { FAMILY_TINT, codeLabel } from '../../utils/scent'
import Icon from '../components/Icon'

export default function ShortlistDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const codes = useShortlistStore((s) => s.codes)
  const remove = useShortlistStore((s) => s.remove)
  const clear = useShortlistStore((s) => s.clear)
  const perfumes = useCatalogStore((s) => s.perfumes)
  const quizResult = useQuizStore((s) => s.result)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const loggedIn = useAuthStore((s) => Boolean(s.token))
  const { start, busy } = useWhatsAppChat()
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  // Codes whose perfume was removed from the catalog are skipped, and the server would reject them
  const saved = codes.flatMap((code) => perfumes.find((p) => p.code === code) ?? [])

  const startChat = async () => {
    // Logged-out visitors are sent to the login page, so the drawer must not stay open over it
    if (!loggedIn) onClose()
    await start({
      perfumeCodes: saved.map((p) => p.code),
      consultationId: quizResult?.inquiryId,
      note: note.trim() || undefined,
    })
  }

  return (
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-wine/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your scent shortlist"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream transition-transform duration-300 ${
          open ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
          <div>
            <p className="eyebrow">Your shortlist</p>
            <p className="mt-1 text-xs text-muted">
              {saved.length} of {MAX_SHORTLIST} saved
            </p>
          </div>
          <button type="button" onClick={onClose} className="icon-button grid" aria-label="Close shortlist" tabIndex={open ? 0 : -1}>
            <Icon name="x" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {saved.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-3xl">Nothing saved yet.</p>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted">
                Tap the bookmark on any scent you like, then send your shortlist to us on WhatsApp.
              </p>
              <Link to="/#catalog" onClick={onClose} className="primary-button mt-6">
                Browse scents
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {saved.map((perfume) => (
                <li key={perfume.code} className="flex items-center gap-4 py-4">
                  <span
                    className="grid h-16 w-16 shrink-0 place-items-center font-display text-lg"
                    style={{ backgroundColor: FAMILY_TINT[perfume.family] }}
                  >
                    {perfume.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/perfume/${perfume.code}`} onClick={onClose} className="font-display text-2xl hover:text-burgundy">
                      {perfume.spectraName}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {codeLabel(perfume.code)} · Inspired by {perfume.inspiredBy}
                    </p>
                    {!perfume.inStock && <p className="mt-1 text-[10px] uppercase tracking-[.12em] text-burgundy">Restocking soon</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(perfume.code)}
                    className="icon-button grid shrink-0"
                    aria-label={`Remove ${perfume.spectraName}`}
                  >
                    <Icon name="x" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {saved.length > 0 && (
          <div className="border-t border-ink/10 px-6 py-5">
            <label htmlFor="shortlist-note" className="eyebrow">
              Anything we should know? <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <textarea
              id="shortlist-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={300}
              rows={2}
              placeholder="e.g. A gift for my brother, something fresh"
              className="field mt-3 resize-none"
            />
            {whatsappAvailable !== false && (
              <button type="button" onClick={startChat} disabled={busy} className="primary-button mt-4 w-full bg-wa hover:bg-wa-deep">
                <Icon name="whatsapp" /> {busy ? 'Opening WhatsApp…' : 'Continue on WhatsApp'}
              </button>
            )}
            <button type="button" onClick={clear} className="mt-3 w-full text-center text-xs text-muted underline underline-offset-4">
              Clear shortlist
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
