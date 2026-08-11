import { Link } from 'react-router-dom'
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCartStore } from '@/stores/cartStore'
import { Button, EmptyState } from '@/components/ui'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { useEffect } from 'react'

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotal } = useCartStore()

  // Lock scroll when open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 z-40 animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-paper-pure shadow-drawer
                   flex flex-col animate-slide-in-right"
        aria-label="Shopping cart"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-mist">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} />
            <h2 className="font-display text-lg font-medium">
              Your Bag
              {items.length > 0 && (
                <span className="ml-2 text-sm text-ash font-body font-normal">
                  ({items.length} {items.length === 1 ? 'item' : 'items'})
                </span>
              )}
            </h2>
          </div>
          <button onClick={closeCart} aria-label="Close cart" className="btn-icon">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag size={40} />}
              title="Your bag is empty"
              description="Add some pieces you love to get started."
              action={
                <Button variant="primary" onClick={closeCart} size="sm">
                  <Link to="/catalog">Browse Collection</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-mist">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 px-6 py-5">
                  {/* Image */}
                  <div className="w-20 h-26 shrink-0 bg-mist overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={getImageUrl(item.imageUrl)}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-mist" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink leading-tight truncate">
                      {item.productName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="w-3 h-3 rounded-full border border-mist shrink-0"
                        style={{ backgroundColor: item.colorHex }}
                        aria-label={item.colorName}
                      />
                      <p className="text-xs text-ash">{item.colorName} · Size {item.size}</p>
                    </div>
                    <p className="text-sm font-semibold mt-2">{formatPrice(item.price)}</p>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-mist">
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-mist transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-mist transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.productName}`}
                        className="text-ash hover:text-danger transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-mist px-6 py-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ash uppercase tracking-widest">Subtotal</span>
              <span className="font-display text-xl font-medium">{formatPrice(subtotal())}</span>
            </div>
            <p className="text-xs text-ash">Shipping and taxes calculated at checkout.</p>
            <div className="space-y-2">
              <Button variant="primary" className="w-full" onClick={closeCart}>
                <Link to="/checkout" className="w-full text-center">
                  Proceed to Checkout
                </Link>
              </Button>
              <Button variant="ghost" className="w-full" onClick={closeCart}>
                <Link to="/cart" className="w-full text-center">
                  View Full Cart
                </Link>
              </Button>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
