import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Clock, Truck, PackageCheck, AlertCircle, XCircle, RotateCcw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItems, OrderStatus } from '@/types/database'
import { formatPrice, formatDate, getStatusClass, getStatusLabel, getPaymentMethodLabel } from '@/lib/utils'
import { Button, Skeleton, ErrorState, Modal, Textarea } from '@/components/ui'
import { toast } from '@/stores/toastStore'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const CANCELLABLE_STATUSES: OrderStatus[] = ['pending', 'confirmed']

const STEPS: { status: OrderStatus; label: string; icon: typeof Clock }[] = [
  { status: 'pending', label: 'Order Placed', icon: Clock },
  { status: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { status: 'processing', label: 'Processing', icon: PackageCheck },
  { status: 'shipped', label: 'Shipped', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
]

export default function AccountOrderDetail() {
  const { orderId } = useParams<{ orderId: string }>()
  const queryClient = useQueryClient()
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  const [returnReason, setReturnReason] = useState('')

  const { data: order, isLoading, error } = useQuery({
    queryKey: ['order-detail', orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*), status_history:order_status_history(*)')
        .eq('id', orderId || '')
        .single()

      if (error) throw error
      return data as OrderWithItems
    },
    enabled: !!orderId,
  })

  useDocumentTitle(orderId ? `Order #${orderId.slice(0, 8).toUpperCase()}` : 'Order Detail')

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase.rpc as any)('cancel_order', { p_order_id: orderId || '' })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-detail', orderId] })
      queryClient.invalidateQueries({ queryKey: ['user-orders'] })
      setCancelModalOpen(false)
      toast.success('Order cancelled')
    },
  })

  const returnMutation = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase.rpc as any)('request_return', {
        p_order_id: orderId || '',
        p_reason: returnReason,
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order-detail', orderId] })
      queryClient.invalidateQueries({ queryKey: ['user-orders'] })
      setReturnModalOpen(false)
      setReturnReason('')
      toast.success('Return request submitted')
    },
  })

  if (isLoading) return <div className="max-w-4xl mx-auto py-12"><Skeleton className="h-96" /></div>
  if (error || !order) return <ErrorState message="Order not found." />

  const addr = order.shipping_address as Record<string, string>
  const currentStepIdx = STEPS.findIndex((s) => s.status === order.status)
  const isCancelledStatus = order.status === 'cancelled'
  const isReturnRequested = order.status === 'return_requested'
  const isReturned = order.status === 'returned'
  const isReturnFlow = isReturnRequested || isReturned
  const showTimeline = !isCancelledStatus
  const effectiveStepIdx = isReturnFlow ? STEPS.length - 1 : currentStepIdx
  const isCancellable = CANCELLABLE_STATUSES.includes(order.status)
  const isReturnable = order.status === 'delivered'

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-mist pb-4 gap-2">
        <div>
          <Link to="/account/orders" className="text-xs uppercase tracking-widest text-ash hover:text-ink font-semibold">
            ← Back to Orders
          </Link>
          <h1 className="editorial-heading text-3xl mt-1">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {isCancellable && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<XCircle size={14} />}
              onClick={() => setCancelModalOpen(true)}
            >
              Cancel Order
            </Button>
          )}
          {isReturnable && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw size={14} />}
              onClick={() => setReturnModalOpen(true)}
            >
              Request Return
            </Button>
          )}
          <span className={getStatusClass(order.status)}>
            {getStatusLabel(order.status)}
          </span>
        </div>
      </div>

      {cancelMutation.error && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4" role="alert">
          {(cancelMutation.error as Error).message || 'Failed to cancel order. Please try again.'}
        </div>
      )}

      {returnMutation.error && (
        <div className="bg-danger-bg border border-danger/20 text-danger text-sm p-4" role="alert">
          {(returnMutation.error as Error).message || 'Failed to submit return request. Please try again.'}
        </div>
      )}

      <Modal open={cancelModalOpen} onClose={() => setCancelModalOpen(false)} title="Cancel this order?">
        <div className="space-y-6">
          <p className="text-sm text-ash">
            This will cancel Order #{order.id.slice(0, 8).toUpperCase()} and cannot be undone. If you've already
            arranged payment, please contact support for a refund.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setCancelModalOpen(false)}
            >
              Keep Order
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              Yes, Cancel It
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={returnModalOpen} onClose={() => setReturnModalOpen(false)} title="Request a return">
        <div className="space-y-6">
          <p className="text-sm text-ash">
            Tell us why you'd like to return Order #{order.id.slice(0, 8).toUpperCase()}. Our team will review your
            request.
          </p>
          <Textarea
            label="Reason for return *"
            placeholder="e.g. Wrong size, item damaged in transit…"
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            rows={3}
          />
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setReturnModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              loading={returnMutation.isPending}
              disabled={returnReason.trim().length < 3}
              onClick={() => returnMutation.mutate()}
            >
              Submit Request
            </Button>
          </div>
        </div>
      </Modal>

      {/* Status Timeline */}
      {showTimeline ? (
        <div className="bg-paper-warm border border-mist p-8">
          <h3 className="font-display text-lg font-medium mb-6">Order Status Timeline</h3>
          <div className="relative flex flex-col md:flex-row justify-between gap-6 md:gap-0">
            {/* Horizontal line for desktop */}
            <div className="hidden md:block absolute top-5 inset-x-8 h-0.5 bg-mist -z-0" />

            {STEPS.map((step, idx) => {
              const isPassed = idx <= effectiveStepIdx
              const isCurrent = idx === effectiveStepIdx && !isReturnFlow
              const Icon = step.icon

              return (
                <div key={step.status} className="relative z-10 flex md:flex-col items-center gap-4 md:gap-2 text-left md:text-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      isPassed
                        ? 'bg-ink text-paper-pure border-ink'
                        : 'bg-paper-pure text-mist-dark border-mist'
                    } ${isCurrent ? 'ring-4 ring-sand/30' : ''}`}
                  >
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className={`text-xs font-semibold uppercase tracking-wider ${isPassed ? 'text-ink' : 'text-ash'}`}>
                      {step.label}
                    </p>
                    {isCurrent && (
                      <p className="text-2xs text-sand-dark font-medium">Current Status</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="bg-danger-bg border border-danger/20 p-6 flex items-center gap-4 text-danger">
          <AlertCircle size={24} />
          <div>
            <h4 className="font-semibold text-sm">Order Cancelled</h4>
            <p className="text-xs">This order has been cancelled. Contact support if you have questions.</p>
          </div>
        </div>
      )}

      {isReturnFlow && (
        <div className="bg-warning-bg border border-warning/20 p-6 flex items-center gap-4 text-warning">
          <RotateCcw size={24} />
          <div>
            <h4 className="font-semibold text-sm">
              {isReturnRequested ? 'Return Requested' : 'Order Returned'}
            </h4>
            <p className="text-xs">
              {isReturnRequested
                ? 'Your return request is being reviewed by our team. We will update the status once processed.'
                : 'This order has been returned and processed.'}
            </p>
          </div>
        </div>
      )}

      {/* History Log */}
      {order.status_history && order.status_history.length > 0 && (
        <div className="border border-mist p-6 space-y-3">
          <h3 className="font-display text-lg font-medium border-b border-mist pb-2">Status Log</h3>
          <div className="space-y-2 text-xs">
            {order.status_history.map((hist) => (
              <div key={hist.id} className="flex items-center justify-between text-ash py-1 border-b border-mist/40 last:border-0">
                <span className="font-semibold text-ink">{getStatusLabel(hist.status)}</span>
                <span>{hist.note}</span>
                <span>{formatDate(hist.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
        <div className="border border-mist p-6 space-y-2">
          <h4 className="font-semibold text-ink uppercase tracking-wider text-xs border-b border-mist pb-2">
            Shipping Address
          </h4>
          <p className="font-semibold text-ink">{addr.fullName}</p>
          <p className="text-ash">{addr.line1} {addr.line2}</p>
          <p className="text-ash">{addr.city}, {addr.state} {addr.postalCode}</p>
          <p className="text-ash">Phone: {addr.phone}</p>
        </div>

        <div className="border border-mist p-6 space-y-2">
          <h4 className="font-semibold text-ink uppercase tracking-wider text-xs border-b border-mist pb-2">
            Payment Summary
          </h4>
          <p className="text-ash"><strong className="text-ink">Method:</strong> {getPaymentMethodLabel(order.payment_method)}</p>
          <p className="text-ash"><strong className="text-ink">Payment Status:</strong> <span className="capitalize">{order.payment_status}</span></p>
          <p className="text-ash"><strong className="text-ink">Subtotal:</strong> {formatPrice(order.subtotal)}</p>
          <p className="text-ash"><strong className="text-ink">Shipping:</strong> {formatPrice(order.shipping_fee)}</p>
          <p className="font-display text-lg font-semibold text-ink pt-2 border-t border-mist">
            Total: {formatPrice(order.total)}
          </p>
        </div>
      </div>

      {/* Item List */}
      <div className="border border-mist p-6 space-y-4">
        <h4 className="font-semibold text-ink uppercase tracking-wider text-xs border-b border-mist pb-2">
          Purchased Items ({order.items.length})
        </h4>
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
      </div>
    </div>
  )
}
