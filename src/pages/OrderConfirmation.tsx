import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { CheckCircle, Package, ArrowRight, Truck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItems } from '@/types/database'
import { formatPrice, formatDate, getPaymentMethodLabel } from '@/lib/utils'
import { Button, Skeleton } from '@/components/ui'

export default function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-confirmation', orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('id', orderId || '')
        .single()

      if (error) throw error
      return data as OrderWithItems
    },
    enabled: !!orderId,
  })

  if (isLoading) {
    return (
      <div className="container-page py-20 max-w-2xl mx-auto">
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h2 className="font-display text-2xl">Order not found</h2>
        <Link to="/"><Button variant="primary">Return Home</Button></Link>
      </div>
    )
  }

  const addr = order.shipping_address as Record<string, string>

  return (
    <div className="container-page py-16 max-w-3xl mx-auto space-y-10">
      {/* Banner */}
      <div className="bg-paper-warm border border-mist p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-success-bg flex items-center justify-center mx-auto text-success">
          <CheckCircle size={36} />
        </div>

        <span className="label-caps text-sand-dark">Thank You For Your Order</span>
        <h1 className="font-display text-3xl md:text-4xl font-medium text-ink">
          Order #{order.id.slice(0, 8).toUpperCase()} Confirmed
        </h1>

        <p className="text-sm text-ash max-w-md mx-auto">
          We've received your order and are preparing it for shipment. A confirmation summary has been saved to your account.
        </p>

        <div className="pt-4 flex justify-center gap-4">
          <Link to={`/account/orders/${order.id}`}>
            <Button variant="secondary" size="sm" leftIcon={<Package size={14} />}>
              Track Order
            </Button>
          </Link>
          <Link to="/catalog">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>

      {/* Order Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
        {/* Shipping details */}
        <div className="border border-mist p-6 space-y-3">
          <h3 className="font-display text-lg font-medium text-ink border-b border-mist pb-2 flex items-center gap-2">
            <Truck size={18} className="text-sand-dark" /> Shipping Address
          </h3>
          <p className="font-semibold text-ink">{addr.fullName}</p>
          <p className="text-ash">{addr.line1} {addr.line2}</p>
          <p className="text-ash">{addr.city}, {addr.state} {addr.postalCode}</p>
          <p className="text-ash">Phone: {addr.phone}</p>
        </div>

        {/* Payment info */}
        <div className="border border-mist p-6 space-y-3">
          <h3 className="font-display text-lg font-medium text-ink border-b border-mist pb-2">
            Payment & Status
          </h3>
          <div className="space-y-1 text-ash">
            <p><strong className="text-ink">Payment Method:</strong> {getPaymentMethodLabel(order.payment_method)}</p>
            <p><strong className="text-ink">Payment Status:</strong> <span className="capitalize">{order.payment_status}</span></p>
            <p><strong className="text-ink">Order Date:</strong> {formatDate(order.created_at)}</p>
            <p><strong className="text-ink">Order Status:</strong> <span className="capitalize font-semibold text-ink">{order.status}</span></p>
          </div>
        </div>
      </div>

      {/* Items Summary */}
      <div className="border border-mist p-6 space-y-4">
        <h3 className="font-display text-lg font-medium text-ink border-b border-mist pb-3">
          Items Ordered ({order.items.length})
        </h3>
        <div className="divide-y divide-mist">
          {order.items.map((item) => (
            <div key={item.id} className="py-3 flex justify-between items-center text-sm">
              <div>
                <p className="font-medium text-ink">{item.product_name}</p>
                <p className="text-xs text-ash">{item.color_name} · Size {item.size} × {item.quantity}</p>
              </div>
              <span className="font-semibold">{formatPrice(item.unit_price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-mist pt-4 space-y-1 text-sm text-right">
          <p className="text-ash">Subtotal: {formatPrice(order.subtotal)}</p>
          <p className="text-ash">Shipping: {order.shipping_fee === 0 ? 'FREE' : formatPrice(order.shipping_fee)}</p>
          <p className="font-display text-xl font-semibold text-ink pt-2 border-t border-mist mt-2">
            Total: {formatPrice(order.total)}
          </p>
        </div>
      </div>
    </div>
  )
}
