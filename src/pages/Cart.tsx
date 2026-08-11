import { Link } from 'react-router-dom'
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag } from 'lucide-react'
import { useCartStore } from '@/stores/cartStore'
import { Button, EmptyState } from '@/components/ui'
import { formatPrice, getImageUrl } from '@/lib/utils'

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, subtotal } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={<ShoppingBag size={48} />}
          title="Your Shopping Bag is Empty"
          description="Explore our latest collection and discover pieces crafted for your wardrobe."
          action={
            <Link to="/catalog">
              <Button variant="primary">Explore Collection</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const shippingFee = subtotal() >= 150 ? 0 : 15
  const total = subtotal() + shippingFee

  return (
    <div className="container-page py-12 space-y-10">
      <div className="flex items-end justify-between border-b border-mist pb-6">
        <div>
          <span className="label-caps">Order Summary</span>
          <h1 className="editorial-heading text-3xl md:text-5xl mt-1">Shopping Bag</h1>
        </div>
        <button
          onClick={clearCart}
          className="text-xs uppercase tracking-widest text-ash hover:text-danger font-medium transition-colors"
        >
          Clear Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Item List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="divide-y divide-mist border-b border-mist">
            {items.map((item) => (
              <div key={item.variantId} className="py-6 flex gap-6">
                {/* Image */}
                <div className="w-24 h-32 bg-mist shrink-0 overflow-hidden">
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
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <Link
                        to={`/products/${item.productName.toLowerCase().replace(/\s+/g, '-')}`}
                        className="font-medium text-base text-ink hover:text-sand-dark transition-colors"
                      >
                        {item.productName}
                      </Link>
                      <span className="font-semibold text-base">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-xs text-ash">
                      <span
                        className="w-3 h-3 rounded-full border border-mist"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.colorName}</span>
                      <span>·</span>
                      <span>Size: {item.size}</span>
                      <span>·</span>
                      <span>SKU: {item.sku}</span>
                    </div>
                  </div>

                  {/* Quantity & Delete */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-mist">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-mist transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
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
                      className="text-xs uppercase tracking-widest text-ash hover:text-danger flex items-center gap-1 transition-colors"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-ash">
            <Link to="/catalog" className="hover:text-ink font-semibold uppercase tracking-widest">
              ← Continue Shopping
            </Link>
            <span>Standard Shipping: $15 (Free over $150)</span>
          </div>
        </div>

        {/* Summary Card */}
        <div className="bg-paper-warm border border-mist p-8 space-y-6 h-fit sticky top-24">
          <h3 className="font-display text-xl font-medium border-b border-mist pb-4">
            Order Summary
          </h3>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-ash">Subtotal</span>
              <span className="font-medium text-ink">{formatPrice(subtotal())}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ash">Estimated Shipping</span>
              <span className="font-medium text-ink">
                {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
              </span>
            </div>
          </div>

          <div className="border-t border-mist pt-4 flex items-center justify-between">
            <span className="font-semibold text-base uppercase tracking-wider text-ink">Total</span>
            <span className="font-display text-2xl font-semibold text-ink">
              {formatPrice(total)}
            </span>
          </div>

          <Link to="/checkout" className="block">
            <Button variant="primary" size="lg" className="w-full" rightIcon={<ArrowRight size={16} />}>
              Proceed to Checkout
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
