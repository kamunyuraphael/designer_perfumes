import { Link } from 'react-router-dom'
import { useContactStore } from '../../controllers/useContactStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'

export default function Footer() {
  const instagramUrl = useContactStore((s) => s.instagramUrl)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const { start } = useWhatsAppChat()

  return (
    <footer className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">
      <div className="flex flex-col justify-between gap-8 border-t border-ink/10 py-12 md:flex-row md:items-end">
        <div>
          <Link to="/" className="font-display text-2xl">
            SpectraGuide<span className="text-gold">.</span>
          </Link>
          <p className="mt-3 text-sm text-muted">Pocket perfumes(18ml), personally curated in Kenya.</p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="nav-link">
            @ra_hvic
          </a>
          {whatsappAvailable !== false && (
            <button type="button" onClick={() => start()} className="nav-link">
              WhatsApp
            </button>
          )}
          <span className="text-faint">© {new Date().getFullYear()} Mini Spectra</span>
        </div>
      </div>
      <p className="pb-10 text-xs leading-5 text-faint">
        Mini Spectra is a fragrance catalog and consultation service. No payments are taken on this site. Designer
        names are used only to describe scent profiles.
      </p>
    </footer>
  )
}
