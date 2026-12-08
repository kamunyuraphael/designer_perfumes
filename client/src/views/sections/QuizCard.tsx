import { Link } from 'react-router-dom'
import { QUIZ_STEPS, useQuizStore } from '../../controllers/useQuizStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import { useContactStore } from '../../controllers/useContactStore'
import type { QuizAnswers } from '../../models/consultation'
import { FAMILY_LABEL, FAMILY_TINT, codeLabel, notesSummary } from '../../utils/scent'
import Icon from '../components/Icon'
import SaveButton from '../components/SaveButton'

interface Step {
  key: keyof QuizAnswers
  title: string
  options: { label: string; value: string }[]
}

// The questions map onto the three answers the server scores: family, gender and occasion
const STEPS: Step[] = [
  {
    key: 'family',
    title: 'How do you want your scent to feel?',
    options: [
      { label: 'Fresh & effortless', value: 'Fresh & Citrus' },
      { label: 'Warm & magnetic', value: 'Oriental & Oud' },
      { label: 'Soft & romantic', value: 'Floral & Sweet' },
      { label: 'Bold & mysterious', value: 'Woody & Spicy' },
    ],
  },
  {
    key: 'gender',
    title: 'Who is it for?',
    options: [
      { label: 'For him', value: 'Men' },
      { label: 'For her', value: 'Women' },
      { label: 'Open to anything', value: 'Unisex' },
    ],
  },
  {
    key: 'occasion',
    title: 'Where will you wear it most?',
    options: [
      { label: 'Work & everyday', value: 'Office & Daily' },
      { label: 'Date night', value: 'Date Night' },
      { label: 'Events & parties', value: 'Events & Party' },
      { label: 'Hot days', value: 'Hot Weather' },
    ],
  },
]

export default function QuizCard() {
  const { step, answers, result, submitting, error } = useQuizStore()
  const answer = useQuizStore((s) => s.answer)
  const next = useQuizStore((s) => s.next)
  const back = useQuizStore((s) => s.back)
  const reset = useQuizStore((s) => s.reset)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const { start, busy } = useWhatsAppChat()

  const shell = 'relative w-full max-w-md bg-cream p-7 text-ink shadow-2xl md:p-9'

  if (result) {
    const picks = result.recommendations
    return (
      <div className={shell} aria-live="polite">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[.2em] text-[#7e706d]">Your matches</p>
          <button type="button" onClick={reset} className="text-xs text-[#7e706d] underline underline-offset-4">
            Start over
          </button>
        </div>
        <h3 className="mt-6 font-display text-4xl leading-tight">
          {picks.length > 0 ? 'Made for your energy.' : 'No exact match yet.'}
        </h3>
        {picks.length === 0 ? (
          <p className="mt-4 text-sm leading-6 text-muted">
            Everything that fits is out of stock right now. Message us and we will find you something close.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
            {picks.map((perfume) => (
              <li key={perfume.code} className="flex items-center gap-4 py-4">
                <span
                  className="grid h-14 w-14 shrink-0 place-items-center font-display text-lg"
                  style={{ backgroundColor: FAMILY_TINT[perfume.family] }}
                >
                  {perfume.code}
                </span>
                <div className="min-w-0 flex-1">
                  <Link to={`/perfume/${perfume.code}`} className="font-display text-2xl leading-none hover:text-burgundy">
                    {perfume.spectraName}
                  </Link>
                  <p className="mt-1 truncate text-xs text-muted">
                    {codeLabel(perfume.code)} · {FAMILY_LABEL[perfume.family]} · {notesSummary(perfume)}
                  </p>
                </div>
                <SaveButton code={perfume.code} name={perfume.spectraName} className="shrink-0 border-ink/15" />
              </li>
            ))}
          </ul>
        )}
        {whatsappAvailable !== false && (
          <button
            type="button"
            disabled={busy}
            onClick={() => start({ perfumeCodes: picks.map((p) => p.code), consultationId: result.inquiryId })}
            className="primary-button mt-7 w-full bg-wa hover:bg-wa-deep"
          >
            <Icon name="whatsapp" /> {busy ? 'Opening WhatsApp…' : 'Chat about these matches'}
          </button>
        )}
      </div>
    )
  }

  const current = STEPS[step]
  const selected = answers[current.key]
  const isLast = step === QUIZ_STEPS - 1

  return (
    <div className={shell}>
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[.2em] text-[#7e706d]">Scent finder</p>
        <span className="text-xs text-[#7e706d]">
          {String(step + 1).padStart(2, '0')} / {String(QUIZ_STEPS).padStart(2, '0')}
        </span>
      </div>
      <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#dfd6ce]" role="progressbar" aria-valuemin={1} aria-valuemax={QUIZ_STEPS} aria-valuenow={step + 1}>
        <div className="h-full bg-burgundy transition-all duration-300" style={{ width: `${((step + 1) / QUIZ_STEPS) * 100}%` }} />
      </div>

      <fieldset>
        <legend className="mt-8 font-display text-4xl leading-tight">{current.title}</legend>
        <div className="mt-7 grid grid-cols-2 gap-3">
          {current.options.map((option) => {
            const active = selected === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => answer(current.key, option.value as never)}
                className={`min-h-20 border p-3 text-left text-sm transition hover:border-burgundy hover:bg-sand ${
                  active ? 'border-burgundy bg-sand' : 'border-ink/15'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 text-sm text-burgundy">
          {error}
        </p>
      )}

      <div className="mt-7 flex gap-3">
        {step > 0 && (
          <button type="button" onClick={back} className="flex items-center justify-center border border-ink/20 px-4 text-sm hover:bg-white" aria-label="Previous question">
            <Icon name="arrowLeft" className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => void next()}
          disabled={!selected || submitting}
          className="flex flex-1 items-center justify-center gap-2 bg-ink px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-burgundy disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Finding your scents…' : isLast ? 'See my matches' : 'Next question'}
          {!submitting && <Icon name="arrow" className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
