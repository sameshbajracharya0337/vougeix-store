import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { Truck, RotateCcw, Clock } from 'lucide-react'

export default function Shipping() {
  return (
    <div className="container-page py-12 md:py-16">
      <PageHeader eyebrow="Help" title="Shipping & Returns" />
      <div className="max-w-3xl space-y-12">
        <section className="space-y-4">
          <h2 className="font-display text-xl font-medium text-ink flex items-center gap-2">
            <Truck size={20} className="text-sand-dark" /> Shipping
          </h2>
          <div className="text-sm text-ash leading-relaxed space-y-3">
            <p>Orders over $150 ship free. Orders below that threshold have a flat shipping fee shown at checkout.</p>
            <p>Most orders are delivered within 5–7 business days after confirmation. You'll be able to follow every
              step from Pending through Delivered on your order's status page.</p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-medium text-ink flex items-center gap-2">
            <Clock size={20} className="text-sand-dark" /> Cancelling an Order
          </h2>
          <div className="text-sm text-ash leading-relaxed space-y-3">
            <p>
              Orders can be cancelled directly from your account while they're still <strong className="text-ink">Pending</strong> or{' '}
              <strong className="text-ink">Confirmed</strong>. Once an order has moved to Processing or beyond, it can no
              longer be cancelled — but you may still be eligible for a return once it's delivered.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-xl font-medium text-ink flex items-center gap-2">
            <RotateCcw size={20} className="text-sand-dark" /> Returns
          </h2>
          <div className="text-sm text-ash leading-relaxed space-y-3">
            <p>
              Once your order is marked <strong className="text-ink">Delivered</strong>, you can request a return from
              the order detail page in your account. Tell us why you'd like to return the item, and our team will
              review the request.
            </p>
            <p>
              If approved, we'll follow up with instructions for sending the item back. Refunds are processed once
              the return is received and inspected.
            </p>
          </div>
        </section>

        <p className="text-sm text-ash">
          Already have an order?{' '}
          <Link to="/account/orders" className="font-semibold text-ink hover:text-sand-dark transition-colors">
            View your order history →
          </Link>
        </p>
      </div>
    </div>
  )
}
