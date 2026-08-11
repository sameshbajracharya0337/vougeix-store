import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Mail, Phone, ShieldCheck, Calendar, ShoppingBag, DollarSign } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { AdminCustomer, OrderWithItemsOnly } from '@/types/database'
import { formatPrice, formatDate, getStatusClass, getStatusLabel, getPaymentMethodLabel } from '@/lib/utils'
import { Skeleton, ErrorState, Badge } from '@/components/ui'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function AdminCustomerDetail() {
  const { id } = useParams<{ id: string }>()

  const { data: customers, isLoading: loadingCustomer } = useQuery({
    queryKey: ['admin-customers-list'],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('admin_list_customers')
      if (error) throw error
      return (data as AdminCustomer[]) ?? []
    },
  })

  const customer = customers?.find((c) => c.id === id)

  useDocumentTitle(customer ? `Admin · ${customer.full_name || 'Customer'}` : 'Admin · Customer')

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-customer-orders', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('user_id', id || '')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as OrderWithItemsOnly[]) ?? []
    },
    enabled: !!id,
  })

  if (loadingCustomer) return <div className="max-w-4xl mx-auto py-12"><Skeleton className="h-96" /></div>
  if (!customer) return <ErrorState message="Customer not found." />

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <Link to="/admin/customers" className="text-xs uppercase tracking-widest text-ash hover:text-ink font-semibold flex items-center gap-1">
          <ArrowLeft size={14} /> Back to Customers
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="editorial-heading text-3xl">{customer.full_name || 'Unnamed Customer'}</h1>
          {customer.role === 'admin' && (
            <Badge variant="sand" className="flex items-center gap-1">
              <ShieldCheck size={10} /> Admin
            </Badge>
          )}
        </div>
      </div>

      {/* Profile Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-paper-warm border border-mist p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-ash text-2xs uppercase tracking-wider font-semibold">
            <Mail size={14} /> Email
          </div>
          <p className="text-sm font-medium text-ink break-all">{customer.email}</p>
        </div>
        <div className="bg-paper-warm border border-mist p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-ash text-2xs uppercase tracking-wider font-semibold">
            <Phone size={14} /> Phone
          </div>
          <p className="text-sm font-medium text-ink">{customer.phone || '—'}</p>
        </div>
        <div className="bg-paper-warm border border-mist p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-ash text-2xs uppercase tracking-wider font-semibold">
            <Calendar size={14} /> Joined
          </div>
          <p className="text-sm font-medium text-ink">{formatDate(customer.created_at)}</p>
        </div>
        <div className="bg-paper-warm border border-mist p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-ash text-2xs uppercase tracking-wider font-semibold">
            <DollarSign size={14} /> Lifetime Spend
          </div>
          <p className="text-sm font-medium text-ink">{formatPrice(customer.total_spent)}</p>
        </div>
      </div>

      {/* Order History */}
      <div className="bg-paper-warm border border-mist p-6 space-y-4">
        <h4 className="font-semibold text-xs uppercase tracking-wider text-ash border-b border-mist pb-3 flex items-center gap-2">
          <ShoppingBag size={14} /> Order History ({orders?.length ?? 0})
        </h4>

        {loadingOrders ? (
          <Skeleton count={3} className="h-16" />
        ) : !orders || orders.length === 0 ? (
          <p className="text-sm text-ash py-6 text-center">This customer hasn't placed any orders yet.</p>
        ) : (
          <div className="divide-y divide-mist">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/admin/orders/${order.id}`}
                className="py-3 flex items-center justify-between text-xs hover:bg-mist/20 transition-colors -mx-2 px-2"
              >
                <div>
                  <p className="font-semibold text-ink">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-ash mt-0.5">
                    {formatDate(order.created_at)} · {order.items.length} item{order.items.length !== 1 ? 's' : ''} · {getPaymentMethodLabel(order.payment_method)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-ink">{formatPrice(order.total)}</span>
                  <span className={getStatusClass(order.status)}>{getStatusLabel(order.status)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
