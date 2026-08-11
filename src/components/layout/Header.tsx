import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, User, Heart, Menu, X, ChevronDown } from 'lucide-react'
import { useAuthContext } from '@/contexts/AuthContext'
import { useCartStore } from '@/stores/cartStore'
import { useUIStore } from '@/stores/uiStore'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { SearchPanel } from './SearchPanel'
import { MobileNav } from './MobileNav'

const NAV_LINKS = [
  {
    label: 'Women',
    href: '/catalog/women',
    children: [
      { label: 'Dresses', href: '/catalog/women-dresses' },
      { label: 'Tops', href: '/catalog/women-tops' },
      { label: 'Outerwear', href: '/catalog/women-outerwear' },
      { label: 'View All', href: '/catalog?gender=women' },
    ],
  },
  {
    label: 'Men',
    href: '/catalog/men',
    children: [
      { label: 'Shirts', href: '/catalog/men-shirts' },
      { label: 'Trousers', href: '/catalog/men-trousers' },
      { label: 'Outerwear', href: '/catalog/men-outerwear' },
      { label: 'View All', href: '/catalog?gender=men' },
    ],
  },
  { label: 'Accessories', href: '/catalog/accessories' },
  { label: 'New Arrivals', href: '/catalog?sort=newest' },
  { label: 'Sale', href: '/catalog?sale=true' },
]

export function Header() {
  const { user } = useAuthContext()
  const totalItems = useCartStore((s) => s.totalItems())
  const openCart = useCartStore((s) => s.openCart)
  const { searchOpen, toggleSearch, openMobileNav } = useUIStore()
  const [scrolled, setScrolled] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const navigate = useNavigate()
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 w-full transition-all duration-300',
          scrolled
            ? 'bg-paper/95 backdrop-blur-md border-b border-mist shadow-panel'
            : 'bg-paper border-b border-mist'
        )}
      >
        {/* Top announcement bar */}
        <div className="bg-ink text-paper-pure text-center py-2 text-xs tracking-widest uppercase">
          Free shipping on orders over $150 &nbsp;·&nbsp; New arrivals every Friday
        </div>

        <div className="container-page">
          <div className="flex items-center justify-between h-16 md:h-18">
            {/* Mobile: hamburger */}
            <button
              id="mobile-nav-toggle"
              aria-label="Open navigation"
              className="btn-icon md:hidden"
              onClick={openMobileNav}
            >
              <Menu size={20} />
            </button>

            {/* Logo */}
            <Link
              to="/"
              className="flex-1 text-center md:flex-initial md:text-left
                         font-display font-semibold text-xl md:text-2xl tracking-[0.15em] text-ink"
              aria-label="VOGUE.IX Home"
            >
              VOGUE.IX
            </Link>

            {/* Desktop nav */}
            <nav ref={dropdownRef} className="hidden md:flex items-center gap-8" aria-label="Main navigation">
              {NAV_LINKS.map((link) => (
                <div key={link.label} className="relative group">
                  {link.children ? (
                    <button
                      className="flex items-center gap-1 label-caps text-ink hover:text-ash transition-colors"
                      onClick={() =>
                        setActiveDropdown(activeDropdown === link.label ? null : link.label)
                      }
                      aria-expanded={activeDropdown === link.label}
                      aria-haspopup="true"
                    >
                      {link.label}
                      <ChevronDown
                        size={12}
                        className={cn(
                          'transition-transform duration-200',
                          activeDropdown === link.label ? 'rotate-180' : ''
                        )}
                      />
                    </button>
                  ) : (
                    <NavLink
                      to={link.href}
                      className={({ isActive }) =>
                        cn('label-caps transition-colors', isActive ? 'text-sand-dark' : 'text-ink hover:text-ash')
                      }
                    >
                      {link.label}
                    </NavLink>
                  )}

                  {/* Dropdown */}
                  {link.children && activeDropdown === link.label && (
                    <div
                      className="absolute top-full left-0 mt-2 w-44 bg-paper-pure border border-mist shadow-product
                                 animate-slide-up z-50"
                      role="menu"
                    >
                      {link.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.href}
                          role="menuitem"
                          onClick={() => setActiveDropdown(null)}
                          className="block px-4 py-3 text-sm text-ink hover:bg-paper-warm
                                     hover:text-sand-dark transition-colors border-b border-mist/50 last:border-0"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1 md:gap-2">
              <button
                id="search-toggle"
                aria-label="Toggle search"
                className="btn-icon"
                onClick={toggleSearch}
              >
                {searchOpen ? <X size={20} /> : <Search size={20} />}
              </button>

              {user ? (
                <div className="relative group">
                  <button aria-label="Account menu" className="btn-icon">
                    <User size={20} />
                  </button>
                  <div
                    className="absolute right-0 top-full mt-2 w-48 bg-paper-pure border border-mist shadow-product
                               opacity-0 invisible group-hover:opacity-100 group-hover:visible
                               transition-all duration-200 z-50"
                    role="menu"
                  >
                    <Link to="/account/profile" role="menuitem"
                          className="block px-4 py-3 text-sm hover:bg-paper-warm transition-colors border-b border-mist/50">
                      My Profile
                    </Link>
                    <Link to="/account/orders" role="menuitem"
                          className="block px-4 py-3 text-sm hover:bg-paper-warm transition-colors border-b border-mist/50">
                      My Orders
                    </Link>
                    <Link to="/account/addresses" role="menuitem"
                          className="block px-4 py-3 text-sm hover:bg-paper-warm transition-colors border-b border-mist/50">
                      Saved Addresses
                    </Link>
                    <Link to="/account/wishlist" role="menuitem"
                          className="block px-4 py-3 text-sm hover:bg-paper-warm transition-colors border-b border-mist/50">
                      Wishlist
                    </Link>
                    <button
                      role="menuitem"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-3 text-sm text-danger hover:bg-danger-bg transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/auth/login" aria-label="Sign in" className="btn-icon">
                  <User size={20} />
                </Link>
              )}

              <Link to="/account/wishlist" aria-label="Wishlist" className="btn-icon hidden md:flex">
                <Heart size={20} />
              </Link>

              <button
                id="cart-toggle"
                aria-label={`Cart, ${totalItems} items`}
                className="btn-icon relative"
                onClick={openCart}
              >
                <ShoppingBag size={20} />
                {totalItems > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-ink text-paper-pure
                               text-2xs flex items-center justify-center font-semibold"
                    aria-hidden="true"
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchPanel />
      <MobileNav links={NAV_LINKS} />
    </>
  )
}
