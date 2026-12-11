import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useCatalogStore } from '../../controllers/useCatalogStore'
import { useContactStore } from '../../controllers/useContactStore'
import { usePricingStore } from '../../controllers/usePricingStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import { useShortlistStore } from '../../controllers/useShortlistStore'
import { useQuizStore } from '../../controllers/useQuizStore'
import Icon from '../components/Icon'
import OfferBanner from '../components/OfferBanner'
import Toaster from '../components/Toaster'
import Footer from './Footer'
import Header from './Header'

// Scrolls to #hash targets (the nav links) and back to the top on every other navigation
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      // The target may not be mounted yet right after a route change
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 50)
      return () => clearTimeout(timer)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function Layout() {
  const loadCatalog = useCatalogStore((s) => s.load)
  const loadContact = useContactStore((s) => s.load)
  const loadPricing = usePricingStore((s) => s.load)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const codes = useShortlistStore((s) => s.codes)
  const quizResult = useQuizStore((s) => s.result)
  const { start, busy } = useWhatsAppChat()

  useEffect(() => {
    void loadCatalog()
    void loadContact()
    void loadPricing()
  }, [loadCatalog, loadContact, loadPricing])

  return (
    <div className="min-h-screen bg-cream text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <ScrollManager />
      <OfferBanner />
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />

      {whatsappAvailable !== false && (
        <button
          type="button"
          disabled={busy}
          onClick={() => start({ perfumeCodes: codes, consultationId: quizResult?.inquiryId })}
          className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-wa px-5 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-1 hover:bg-wa-deep disabled:opacity-60 md:hidden"
        >
          <Icon name="whatsapp" /> Ask us
        </button>
      )}
      <Toaster />
    </div>
  )
}
