import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { DollarSign, ShoppingBag, AlertTriangle, ArrowRight, RotateCcw, TrendingUp } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { OrderWithItemsOnly } from '@/types/database'
import { formatPrice, getStatusClass, getStatusLabel, getPaymentMethodLabel } from '@/lib/utils'
import { Skeleton } from '@/components/ui'

const TREND_DAYS = 14

export default function AdminDashboard() {
  // Fetch orders total & count (with items, for best-seller aggregation)
  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-dashboard-orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as OrderWithItemsOnly[]) ?? []
    },
  })

  // Fetch low stock variants (< 5)
  const { data: lowStockVariants, isLoading: loadingStock } = useQuery({
    queryKey: ['admin-dashboard-lowstock'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_variants')
        .select('*, product:products(name, slug)')
        .lte('stock_qty', 5)
        .order('stock_qty', { ascending: true })

      if (error) throw error
      return (data as any[]) ?? []
    },
  })

  const totalRevenue = ordersData?.reduce((sum, o) => sum + Number(o.total), 0) ?? 0
  const pendingOrdersCount = ordersData?.filter((o) => o.status === 'pending').length ?? 0
  const pendingReturnsCount = ordersData?.filter((o) => o.status === 'return_requested').length ?? 0

  const revenueByDay = useMemo(() => {
    const days = Array.from({ length: TREND_DAYS }, (_, i) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - (TREND_DAYS - 1 - i))
      return d
    })
    return days.map((day) => {
      const dayEnd = new Date(day)
      dayEnd.setDate(dayEnd.getDate() + 1)
      const total = (ordersData ?? [])
        .filter((o) => {
          const created = new Date(o.created_at)
          return created >= day && created < dayEnd
        })
        .reduce((sum, o) => sum + Number(o.total), 0)
      return { date: day, total }
    })
  }, [ordersData])

  const maxDayRevenue = Math.max(1, ...revenueByDay.map((d) => d.total))

  const bestSellers = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number; image: string | null }>()
    ;(ordersData ?? []).forEach((order) => {
      order.items?.forEach((item) => {
        const existing = map.get(item.product_name)
        if (existing) {
          existing.qty += item.quantity
          existing.revenue += item.unit_price * item.quantity
        } else {
          map.set(item.product_name, {
            name: item.product_name,
            qty: item.quantity,
            revenue: item.unit_price * item.quantity,
            image: item.image_url,
          })
        }
      })
    })
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty).slice(0, 5)
  }, [ordersData])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="editorial-heading text-3xl font-medium">Dashboard Overview</h1>
        <p className="text-xs text-ash mt-1">Real-time performance metrics and fulfillment alerts.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <div className="flex items-center justify-between text-ash">
            <span className="text-xs uppercase tracking-widest font-semibold">Total Revenue</span>
            <DollarSign size={20} className="text-sand-dark" />
          </div>
          {loadingOrders ? <Skeleton className="h-8 w-24" /> : (
            <p className="font-display text-3xl font-semibold text-ink">{formatPrice(totalRevenue)}</p>
          )}
        </div>

        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <div className="flex items-center justify-between text-ash">
            <span className="text-xs uppercase tracking-widest font-semibold">Total Orders</span>
            <ShoppingBag size={20} className="text-sand-dark" />
          </div>
          {loadingOrders ? <Skeleton className="h-8 w-24" /> : (
            <div className="flex items-baseline gap-3">
              <p className="font-display text-3xl font-semibold text-ink">{ordersData?.length ?? 0}</p>
              {pendingOrdersCount > 0 && (
                <span className="text-xs font-semibold text-warning">({pendingOrdersCount} pending)</span>
              )}
            </div>
          )}
        </div>

        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <div className="flex items-center justify-between text-ash">
            <span className="text-xs uppercase tracking-widest font-semibold">Low-Stock Alerts</span>
            <AlertTriangle size={20} className="text-warning" />
          </div>
          {loadingStock ? <Skeleton className="h-8 w-24" /> : (
            <p className="font-display text-3xl font-semibold text-ink">{lowStockVariants?.length ?? 0}</p>
          )}
        </div>

        <div className="bg-paper-warm border border-mist p-6 space-y-2">
          <div className="flex items-center justify-between text-ash">
            <span className="text-xs uppercase tracking-widest font-semibold">Pending Returns</span>
            <RotateCcw size={20} className="text-warning" />
          </div>
          {loadingOrders ? <Skeleton className="h-8 w-24" /> : (
            <p className="font-display text-3xl font-semibold text-ink">{pendingReturnsCount}</p>
          )}
        </div>
      </div>

      {/* Sales Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-paper-warm border border-mist p-6 space-y-4">
          <h3 className="font-display text-lg font-medium flex items-center gap-2">
            <TrendingUp size={18} className="text-sand-dark" /> Revenue — Last {TREND_DAYS} Days
          </h3>
          {loadingOrders ? (
            <Skeleton className="h-40" />
          ) : (
            <div className="flex items-end gap-1.5 h-40">
              {revenueByDay.map((d) => {
                const pct = Math.max(2, Math.round((d.total / maxDayRevenue) * 100))
                return (
                  <div key={d.date.toISOString()} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5 group">
                    <div
                      className="w-full bg-sand-dark/70 group-hover:bg-ink transition-colors"
                      style={{ height: `${pct}%` }}
                      title={`${d.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${formatPrice(d.total)}`}
                    />
                    <span className="text-2xs text-ash">
                      {d.date.toLocaleDateString(undefined, { day: 'numeric' })}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <h3 className="font-display text-lg font-medium">Best Sellers</h3>
          {loadingOrders ? (
            <Skeleton count={3} className="h-12" />
          ) : bestSellers.length === 0 ? (
            <p className="text-xs text-ash">No sales yet.</p>
          ) : (
            <div className="divide-y divide-mist">
              {bestSellers.map((p, idx) => (
                <div key={p.name} className="py-2.5 flex items-center gap-3 text-xs">
                  <span className="w-5 text-ash font-semibold">{idx + 1}</span>
                  {p.image ? (
                    <img src={p.image} alt="" className="w-8 h-10 object-cover bg-mist shrink-0" />
                  ) : (
                    <div className="w-8 h-10 bg-mist shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink truncate">{p.name}</p>
                    <p className="text-ash">{p.qty} sold · {formatPrice(p.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-mist pb-3">
            <h3 className="font-display text-lg font-medium">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs uppercase tracking-widest text-sand-dark hover:text-ink font-semibold flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="divide-y divide-mist">
            {ordersData?.slice(0, 5).map((order) => (
              <div key={order.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <Link to={`/admin/orders/${order.id}`} className="font-semibold text-ink hover:underline">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </Link>
                  <p className="text-ash mt-0.5">{formatPrice(Number(order.total))} · {getPaymentMethodLabel(order.payment_method)}</p>
                </div>
                <span className={getStatusClass(order.status)}>{getStatusLabel(order.status)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-paper-warm border border-mist p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-mist pb-3">
            <h3 className="font-display text-lg font-medium">Low Stock Inventory</h3>
            <Link to="/admin/inventory" className="text-xs uppercase tracking-widest text-sand-dark hover:text-ink font-semibold flex items-center gap-1">
              Manage Inventory <ArrowRight size={12} />
            </Link>
          </div>

          <div className="divide-y divide-mist">
            {lowStockVariants?.slice(0, 5).map((v) => (
              <div key={v.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-ink">{(v as unknown as { product: { name: string } }).product?.name || 'Product'}</p>
                  <p className="text-ash">{v.color_name} · Size {v.size} (SKU: {v.sku})</p>
                </div>
                <span className="badge-warning font-semibold">{v.stock_qty} left</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
