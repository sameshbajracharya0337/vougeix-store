import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/utils'

interface NavChild { label: string; href: string }
interface NavLink { label: string; href: string; children?: NavChild[] }

export function MobileNav({ links }: { links: NavLink[] }) {
  const { mobileNavOpen, closeMobileNav } = useUIStore()

  // Lock body scroll when open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [mobileNavOpen])

  if (!mobileNavOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/50 z-40 animate-fade-in"
        onClick={closeMobileNav}
        aria-hidden="true"
      />
      {/* Drawer */}
      <nav
        className="fixed inset-y-0 left-0 z-50 w-[85vw] max-w-sm bg-paper-pure
                   flex flex-col animate-slide-in-right overflow-y-auto"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-mist">
          <Link
            to="/"
            onClick={closeMobileNav}
            className="font-display font-semibold text-xl tracking-[0.15em]"
          >
            VOGUE.IX
          </Link>
          <button onClick={closeMobileNav} aria-label="Close menu" className="btn-icon">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 px-6 py-8 space-y-1">
          {links.map((link) => (
            <div key={link.label}>
              {link.children ? (
                <>
                  <p className="label-caps py-3 border-b border-mist">{link.label}</p>
                  <div className="pl-4 space-y-1 mt-1">
                    {link.children.map((child) => (
                      <NavLink
                        key={child.label}
                        to={child.href}
                        onClick={closeMobileNav}
                        className={({ isActive }) =>
                          cn('block py-2 text-sm transition-colors',
                            isActive ? 'text-sand-dark font-semibold' : 'text-ink hover:text-ash')
                        }
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                </>
              ) : (
                <NavLink
                  to={link.href}
                  onClick={closeMobileNav}
                  className={({ isActive }) =>
                    cn('block py-3 border-b border-mist label-caps transition-colors',
                      isActive ? 'text-sand-dark' : 'text-ink hover:text-ash')
                  }
                >
                  {link.label}
                </NavLink>
              )}
            </div>
          ))}
        </div>

        {/* Footer links */}
        <div className="px-6 pb-8 space-y-3 border-t border-mist pt-6">
          <Link to="/account/profile" onClick={closeMobileNav}
                className="block text-sm text-ash hover:text-ink transition-colors">My Account</Link>
          <Link to="/account/orders" onClick={closeMobileNav}
                className="block text-sm text-ash hover:text-ink transition-colors">My Orders</Link>
          <Link to="/account/addresses" onClick={closeMobileNav}
                className="block text-sm text-ash hover:text-ink transition-colors">Saved Addresses</Link>
          <Link to="/account/wishlist" onClick={closeMobileNav}
                className="block text-sm text-ash hover:text-ink transition-colors">Wishlist</Link>
        </div>
      </nav>
    </>
  )
}
