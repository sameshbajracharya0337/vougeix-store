import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Package, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/contexts/AuthContext'
import type { OrderWithItems } from '@/types/database'
import { formatPrice, formatDate, getStatusClass, getStatusLabel } from '@/lib/utils'
import { Skeleton, EmptyState, Button } from '@/components/ui'

export default function AccountOrders() {
  const { user } = useAuthContext()

  const { data: orders, isLoading } = useQuery({
    queryKey: ['user-orders', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as OrderWithItems[]) ?? []
    },
    enabled: !!user,
  })

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="border-b border-mist pb-4">
        <span className="label-caps">Account</span>
        <h1 className="editorial-heading text-3xl mt-1">Order History</h1>
      </div>

      {isLoading ? (
        <Skeleton count={3} className="h-36" />
      ) : orders?.length === 0 ? (
        <EmptyState
          icon={<Package size={40} />}
          title="No orders yet"
          description="When you place orders, they will appear here with live tracking."
          action={
            <Link to="/catalog">
              <Button variant="primary" size="sm">Shop Collection</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {orders?.map((order) => (
            <div key={order.id} className="bg-paper-warm border border-mist p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-mist pb-4 gap-2">
                <div>
                  <span className="text-2xs uppercase tracking-widest text-ash">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </span>
                  <p className="text-xs text-ash mt-0.5">Placed on {formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={getStatusClass(order.status)}>
                    {getStatusLabel(order.status)}
                  </span>
                  <span className="font-semibold text-sm text-ink">{formatPrice(order.total)}</span>
                </div>
              </div>

              {/* Items preview */}
              <div className="divide-y divide-mist/50">
                {order.items.map((item) => (
                  <div key={item.id} className="py-2 flex justify-between text-xs">
                    <span className="text-ink font-medium">
                      {item.product_name} ({item.color_name}, {item.size}) × {item.quantity}
                    </span>
                    <span className="text-ash">{formatPrice(item.unit_price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <Link
                  to={`/account/orders/${order.id}`}
                  className="text-xs uppercase tracking-widest font-semibold text-sand-dark hover:text-ink flex items-center gap-1"
                >
                  View Details & Status Timeline <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
