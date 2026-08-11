import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Globe, Share2 } from 'lucide-react'
import { toast } from '@/stores/toastStore'

const FOOTER_LINKS = {
  Shop: [
    { label: 'New Arrivals', href: '/catalog?sort=newest' },
    { label: 'Women', href: '/catalog?gender=women' },
    { label: 'Men', href: '/catalog?gender=men' },
    { label: 'Accessories', href: '/catalog/accessories' },
    { label: 'Sale', href: '/catalog?sale=true' },
  ],
  Help: [
    { label: 'FAQ', href: '/faq' },
    { label: 'Shipping & Returns', href: '/shipping' },
    { label: 'Size Guide', href: '/size-guide' },
    { label: 'Contact Us', href: '/contact' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'Press', href: '/press' },
    { label: 'Careers', href: '/careers' },
  ],
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  const handleNewsletterSubmit = async () => {
    if (!EMAIL_PATTERN.test(newsletterEmail)) {
      toast.error('Please enter a valid email address')
      return
    }
    setSubscribing(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setSubscribing(false)
    toast.success('Subscribed! Watch your inbox for new arrivals.')
    setNewsletterEmail('')
  }

  return (
    <footer className="bg-ink text-paper-pure" aria-label="Site footer">
      <div className="container-page py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link to="/" className="font-display font-semibold text-2xl tracking-[0.15em]">
              VOGUE.IX
            </Link>
            <p className="mt-4 text-sm text-ash-light leading-relaxed max-w-xs">
              Curated fashion for the discerning wardrobe. Editorial pieces, timeless
              essentials, and thoughtful design — delivered to your door.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a
                href="https://instagram.com"
                aria-label="Follow us on Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-icon text-ash-light hover:text-sand transition-colors"
              >
                <Globe size={18} />
              </a>
              <a
                href="https://twitter.com"
                aria-label="Follow us on Twitter"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-icon text-ash-light hover:text-sand transition-colors"
              >
                <Share2 size={18} />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-ash-light mb-5">
                {title}
              </h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-ash-light hover:text-paper-pure transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t border-ink-muted">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-ash-light mb-1">Newsletter</p>
              <p className="text-sm text-ash-light">New arrivals and exclusive offers — no spam.</p>
            </div>
            <form
              className="flex gap-0 max-w-sm w-full"
              onSubmit={(e) => {
                e.preventDefault()
                handleNewsletterSubmit()
              }}
              aria-label="Newsletter signup"
            >
              <input
                type="email"
                placeholder="your@email.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-ink-soft border border-ink-muted px-4 py-2.5 text-sm text-paper-pure
                           placeholder:text-ash focus:outline-none focus:border-sand transition-colors"
                aria-label="Email address for newsletter"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="bg-sand text-ink-soft px-5 py-2.5 text-xs font-semibold uppercase tracking-widest
                           hover:bg-sand-dark transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {subscribing ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-8 border-t border-ink-muted flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-ash">
            © {new Date().getFullYear()} VOGUE.IX. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs text-ash">
            <Link to="/privacy" className="hover:text-paper-pure transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-paper-pure transition-colors">Terms of Service</Link>
            <Link to="/cookies" className="hover:text-paper-pure transition-colors">Cookies</Link>
          </div>
          <div className="flex items-center gap-2 text-xs text-ash">
            <span>Payment:</span>
            <span className="font-semibold text-paper-warm">COD</span>
            <span>·</span>
            <span className="font-semibold text-paper-warm">Bank Transfer</span>
            <span>·</span>
            <span className="font-semibold text-paper-warm">Card</span>
            <span>·</span>
            <span className="font-semibold text-paper-warm">PayPal</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
