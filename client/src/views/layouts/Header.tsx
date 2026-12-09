import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../../controllers/useAuthStore'
import { useContactStore } from '../../controllers/useContactStore'
import { useQuizStore } from '../../controllers/useQuizStore'
import { useShortlistStore } from '../../controllers/useShortlistStore'
import { useWhatsAppChat } from '../../controllers/useWhatsAppChat'
import Icon from '../components/Icon'
import ShortlistDrawer from './ShortlistDrawer'

const links = [
  { to: '/#catalog', label: 'Shop scents' },
  { to: '/#finder', label: 'Scent finder' },
  { to: '/#story', label: 'Our story' },
]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const codes = useShortlistStore((s) => s.codes)
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const instagramUrl = useContactStore((s) => s.instagramUrl)
  const whatsappAvailable = useContactStore((s) => s.whatsappAvailable)
  const quizResult = useQuizStore((s) => s.result)
  const { start, busy } = useWhatsAppChat()

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10 lg:px-16">
          <Link to="/" className="flex items-center gap-3" aria-label="SpectraGuide home" onClick={closeMenu}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-burgundy text-cream">
              <Icon name="sparkle" className="h-4 w-4" />
            </span>
            <span className="font-display text-xl tracking-tight">
              SpectraGuide<span className="text-gold">.</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm lg:flex" aria-label="Main">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="nav-link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="icon-button hidden sm:grid" aria-label="Instagram">
              <Icon name="instagram" />
            </a>
            {(user?.role === 'owner' || user?.role === 'admin') && (
              <Link to="/admin" className="nav-link hidden px-2 text-sm sm:block">
                Admin
              </Link>
            )}
            {token ? (
              <NavLink to="/account" className="icon-button grid" aria-label="Your account" title={user?.name}>
                <Icon name="user" />
              </NavLink>
            ) : (
              <Link to="/login" className="nav-link hidden px-2 text-sm sm:block">
                Log in
              </Link>
            )}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-ink/15 transition hover:bg-white"
              aria-label={`Shortlist, ${codes.length} saved`}
            >
              <Icon name="bookmark" />
              {codes.length > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-burgundy text-[10px] text-white">
                  {codes.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="icon-button grid lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <Icon name={menuOpen ? 'x' : 'menu'} />
            </button>
            {whatsappAvailable !== false && (
              <button
                type="button"
                disabled={busy}
                onClick={() => start({ perfumeCodes: codes, consultationId: quizResult?.inquiryId })}
                className="hidden items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-sm font-semibold text-white transition hover:bg-burgundy-deep disabled:opacity-60 md:flex"
              >
                <Icon name="whatsapp" className="h-4 w-4" /> Let&apos;s talk scents
              </button>
            )}
          </div>
        </div>

        {menuOpen && (
          <nav className="grid gap-1 border-t border-ink/10 px-5 py-4 text-sm lg:hidden" aria-label="Mobile">
            {links.map((link) => (
              <Link key={link.to} to={link.to} onClick={closeMenu} className="rounded-lg px-3 py-3 hover:bg-white">
                {link.label}
              </Link>
            ))}
            {!token && (
              <Link to="/login" onClick={closeMenu} className="rounded-lg px-3 py-3 hover:bg-white">
                Log in or sign up
              </Link>
            )}
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-3 hover:bg-white">
              Instagram
            </a>
          </nav>
        )}
      </header>
      <ShortlistDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  )
}
