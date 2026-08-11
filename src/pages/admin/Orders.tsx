import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItems } from '@/types/database'
import { formatPrice, formatDate, getStatusClass, getStatusLabel, getPaymentMethodLabel } from '@/lib/utils'
import { Skeleton } from '@/components/ui'

export default function AdminOrders() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as OrderWithItems[]) ?? []
    },
  })

  return (
    <div className="space-y-8">
      <div className="border-b border-mist pb-4">
        <h1 className="editorial-heading text-3xl font-medium">Order Fulfillment</h1>
        <p className="text-xs text-ash mt-1">Review orders, update status lifecycle, and track payments.</p>
      </div>

      {isLoading ? (
        <Skeleton count={5} className="h-16" />
      ) : (
        <div className="bg-paper-warm border border-mist overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-mist bg-mist/30 text-ash uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Fulfillment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink">
              {orders?.map((o) => {
                const addr = o.shipping_address as Record<string, string>
                return (
                  <tr key={o.id} className="hover:bg-mist/20 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="py-3 px-4 text-ash">{formatDate(o.created_at)}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{addr.fullName}</p>
                      <p className="text-2xs text-ash">{addr.city}, {addr.country}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{getPaymentMethodLabel(o.payment_method)}</p>
                      <p className={`text-2xs capitalize ${o.payment_status === 'received' ? 'text-success font-semibold' : 'text-ash'}`}>
                        {o.payment_status}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-semibold">{formatPrice(o.total)}</td>
                    <td className="py-3 px-4">
                      <span className={getStatusClass(o.status)}>{getStatusLabel(o.status)}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link to={`/admin/orders/${o.id}`} className="btn-icon inline-flex" title="Manage Order">
                        <Eye size={16} />
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
