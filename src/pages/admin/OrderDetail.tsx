import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, CheckCircle2, DollarSign, RotateCcw, XCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItems, OrderStatus, PaymentStatus } from '@/types/database'
import { formatPrice, formatDate, getStatusClass, getStatusLabel, getPaymentMethodLabel } from '@/lib/utils'
import { Button, Select, Skeleton, Textarea } from '@/components/ui'
import { toast } from '@/stores/toastStore'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'return_requested', label: 'Return Requested' },
  { value: 'returned', label: 'Returned' },
]

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [statusNote, setStatusNote] = useState('')

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order-detail', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*), status_history:order_status_history(*)')
        .eq('id', id || '')
        .single()

      if (error) throw error
      return data as OrderWithItems
    },
    enabled: !!id,
  })

  useDocumentTitle(id ? `Admin · Order #${id.slice(0, 8).toUpperCase()}` : 'Admin · Order Detail')

  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: OrderStatus) => {
      if (!id) return

      // 1. Update Order Status
      const { error: orderError } = await (supabase.from('orders') as any)
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (orderError) throw orderError

      // 2. Append to Status History
      const { error: histError } = await (supabase.from('order_status_history') as any).insert({
        order_id: id,
        status: newStatus,
        note: statusNote || `Status updated to ${newStatus} by admin`,
      })

      if (histError) throw histError
    },
    onSuccess: (_data, newStatus) => {
      queryClient.invalidateQueries({ queryKey: ['admin-order-detail', id] })
      setStatusNote('')
      toast.success(`Order status updated to ${getStatusLabel(newStatus)}`)
    },
  })

  const updatePaymentStatusMutation = useMutation({
    mutationFn: async (newPaymentStatus: PaymentStatus) => {
      if (!id) return
      const { error } = await (supabase.from('orders') as any)
        .update({ payment_status: newPaymentStatus, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-order-detail', id] })
      toast.success('Payment marked as received')
    },
  })

  if (isLoading) return <div className="max-w-4xl mx-auto py-12"><Skeleton className="h-96" /></div>
  if (!order) return <p>Order not found.</p>

  const addr = order.shipping_address as Record<string, string>

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <Link to="/admin/orders" className="text-xs uppercase tracking-widest text-ash hover:text-ink font-semibold flex items-center gap-1">
          <ArrowLeft size={14} /> Back to Orders
        </Link>
        <div className="flex items-center justify-between mt-2">
          <h1 className="editorial-heading text-3xl">
            Manage Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <span className={getStatusClass(order.status)}>{getStatusLabel(order.status)}</span>
        </div>
      </div>

      {/* Admin Quick Action Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-paper-warm border border-mist p-6">
        {/* Status Stepper Form */}
        <div className="space-y-3">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ink">Update Fulfillment Status</h4>
          <Select
            value={order.status}
            onChange={(e) => updateStatusMutation.mutate(e.target.value as OrderStatus)}
            options={STATUS_OPTIONS}
          />
          <Textarea
            placeholder="Add status note (e.g. Tracking # tracking-xyz123)"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            rows={2}
          />
        </div>

        {/* Payment Received Toggle */}
        <div className="space-y-3 border-t md:border-t-0 md:border-l border-mist pt-4 md:pt-0 md:pl-6">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ink">Payment Status</h4>
          <div className="flex items-center gap-3">
            <span className="text-sm text-ash font-medium">{getPaymentMethodLabel(order.payment_method)} Payment:</span>
            <span className={`font-semibold capitalize text-sm ${order.payment_status === 'received' ? 'text-success' : 'text-warning'}`}>
              {order.payment_status}
            </span>
          </div>

          {order.payment_status !== 'received' ? (
            <Button
              variant="sand"
              size="sm"
              leftIcon={<DollarSign size={16} />}
              onClick={() => updatePaymentStatusMutation.mutate('received')}
              loading={updatePaymentStatusMutation.isPending}
            >
              Mark Payment as Received
            </Button>
          ) : (
            <div className="flex items-center gap-1 text-xs text-success font-semibold">
              <CheckCircle2 size={16} /> Payment Verified & Received
            </div>
          )}
        </div>
      </div>

      {/* Return Request Panel */}
      {order.status === 'return_requested' && (
        <div className="bg-warning-bg border border-warning/30 p-6 space-y-4">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-warning flex items-center gap-2">
            <RotateCcw size={14} /> Return Requested
          </h4>
          <p className="text-sm text-ink">
            {order.status_history
              ?.filter((h) => h.status === 'return_requested')
              .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0]?.note ||
              'Customer requested a return.'}
          </p>
          <div className="flex gap-3">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<CheckCircle2 size={16} />}
              loading={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate('returned')}
            >
              Approve Return
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<XCircle size={16} />}
              loading={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate('delivered')}
            >
              Reject Return
            </Button>
          </div>
        </div>
      )}

      {/* Customer & Address Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ash border-b border-mist pb-2">
            Shipping Information
          </h4>
          <p className="font-semibold text-ink">{addr.fullName}</p>
          <p className="text-ash">{addr.line1} {addr.line2}</p>
          <p className="text-ash">{addr.city}, {addr.state} {addr.postalCode}, {addr.country}</p>
          <p className="text-ash">Phone: {addr.phone}</p>
        </div>

        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <h4 className="font-semibold text-xs uppercase tracking-wider text-ash border-b border-mist pb-2">
            Financial Snapshot
          </h4>
          <p className="text-ash"><strong className="text-ink">Placed On:</strong> {formatDate(order.created_at)}</p>
          <p className="text-ash"><strong className="text-ink">Subtotal:</strong> {formatPrice(order.subtotal)}</p>
          <p className="text-ash"><strong className="text-ink">Shipping Fee:</strong> {formatPrice(order.shipping_fee)}</p>
          <p className="font-display text-xl font-semibold text-ink pt-2 border-t border-mist">
            Total Charged: {formatPrice(order.total)}
          </p>
        </div>
      </div>

      {/* Order Status History Log */}
      <div className="bg-paper-warm border border-mist p-6 space-y-4">
        <h4 className="font-semibold text-xs uppercase tracking-wider text-ash border-b border-mist pb-2">
          Status History Trail
        </h4>
        <div className="space-y-2 text-xs">
          {order.status_history?.map((h) => (
            <div key={h.id} className="flex justify-between items-center py-1.5 border-b border-mist/40 last:border-0">
              <span className="font-semibold uppercase text-ink">{getStatusLabel(h.status)}</span>
              <span className="text-ash">{h.note || 'No notes'}</span>
              <span className="text-ash">{formatDate(h.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
