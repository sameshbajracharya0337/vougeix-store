import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, FolderOpen, ShoppingCart,
  Warehouse, Star, LogOut, ChevronRight, Menu, X, Users
} from 'lucide-react'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import { Toaster } from '@/components/ui'

const NAV_ITEMS = [
  { label: 'Dashboard',  href: '/admin',            icon: LayoutDashboard, exact: true },
  { label: 'Products',   href: '/admin/products',   icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderOpen },
  { label: 'Orders',     href: '/admin/orders',     icon: ShoppingCart },
  { label: 'Customers',  href: '/admin/customers',  icon: Users },
  { label: 'Inventory',  href: '/admin/inventory',  icon: Warehouse },
  { label: 'Reviews',    href: '/admin/reviews',    icon: Star },
]

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const Sidebar = () => (
    <nav className="flex flex-col h-full" aria-label="Admin navigation">
      <div className="px-6 py-6 border-b border-mist flex items-start justify-between">
        <div>
          <NavLink to="/" className="font-display font-semibold text-xl tracking-[0.15em]">
            VOGUE.IX
          </NavLink>
          <p className="text-2xs uppercase tracking-widest text-ash mt-1">Admin Console</p>
        </div>
        <button
          className="lg:hidden btn-icon -mr-2 -mt-1"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close admin menu"
        >
          <X size={18} />
        </button>
      </div>

      <ul className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            <NavLink
              to={item.href}
              end={item.exact}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-sm transition-colors',
                  isActive
                    ? 'bg-ink text-paper-pure'
                    : 'text-ash hover:bg-mist hover:text-ink'
                )
              }
            >
              <item.icon size={16} />
              {item.label}
              <ChevronRight size={12} className="ml-auto opacity-40" />
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="px-3 py-4 border-t border-mist">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-ash hover:text-danger
                     hover:bg-danger-bg transition-colors rounded-sm"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </nav>
  )

  return (
    <div className="flex min-h-dvh bg-paper">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 border-r border-mist bg-paper-pure flex-col shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-ink/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-64 bg-paper-pure border-r border-mist lg:hidden animate-slide-in-right">
            <Sidebar />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-paper-pure border-b border-mist px-6 h-14 flex items-center gap-4">
          <button
            className="lg:hidden btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <NavLink to="/" className="text-xs text-ash hover:text-ink transition-colors">
            ← View Store
          </NavLink>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>

      <Toaster />
    </div>
  )
}
