import { useContactStore } from '../../controllers/useContactStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import Icon from '../components/Icon'
import QuizCard from './QuizCard'

export default function ScentFinder() {
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const { start, busy } = useWhatsAppChat()

  return (
    <section id="finder" className="scroll-mt-20 bg-wine text-cream">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-20 md:px-10 lg:px-16 lg:py-28">
          <div className="eyebrow text-[#d4a885]">
            <Icon name="sparkle" className="h-4 w-4" /> Your scent, decoded
          </div>
          <h2 className="mt-7 max-w-xl font-display text-5xl leading-[.95] tracking-[-.045em] md:text-7xl">
            Not sure where to start?
          </h2>
          <p className="mt-7 max-w-lg text-base leading-7 text-[#d5c9c6]">
            Tell us what you love, when you&apos;ll wear it, and how you want to feel. We&apos;ll narrow the collection to
            scents made for your energy.
          </p>
          {whatsappAvailable !== false && (
            <button
              type="button"
              disabled={busy}
              onClick={() => start({ note: "I'd like a personal scent consultation." })}
              className="mt-9 flex w-fit items-center gap-3 rounded-full bg-cream px-6 py-3.5 text-sm font-semibold text-wine transition hover:bg-white disabled:opacity-60"
            >
              Prefer a real person? Chat with us <Icon name="arrow" />
            </button>
          )}
        </div>
        <div className="relative flex min-h-[520px] items-center justify-center overflow-hidden bg-burgundy p-5 sm:p-8 md:p-16">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full border border-white/10" />
          <QuizCard />
        </div>
      </div>
    </section>
  )
}
