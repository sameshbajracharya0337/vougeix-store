import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Search, Eye, ShieldCheck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { AdminCustomer } from '@/types/database'
import { formatPrice, formatDate } from '@/lib/utils'
import { Skeleton, EmptyState, Input, Badge } from '@/components/ui'

export default function AdminCustomers() {
  const [search, setSearch] = useState('')

  const { data: customers, isLoading, error } = useQuery({
    queryKey: ['admin-customers-list'],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('admin_list_customers')
      if (error) throw error
      return (data as AdminCustomer[]) ?? []
    },
  })

  const filtered = useMemo(() => {
    if (!customers) return []
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        (c.full_name || '').toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    )
  }, [customers, search])

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-mist pb-4">
        <div>
          <h1 className="editorial-heading text-3xl font-medium">Customers</h1>
          <p className="text-xs text-ash mt-1">Browse your customer directory and their order history.</p>
        </div>
        <div className="w-full sm:w-72">
          <Input
            placeholder="Search name, email, or phone…"
            leftIcon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton count={5} className="h-16" />
      ) : error ? (
        <EmptyState title="Failed to load customers" description="Please try refreshing the page." />
      ) : filtered.length === 0 ? (
        <EmptyState title="No customers found" description="Try a different search term." />
      ) : (
        <div className="bg-paper-warm border border-mist overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-mist bg-mist/30 text-ash uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Lifetime Spend</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-mist/20 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{c.full_name || 'Unnamed Customer'}</p>
                      {c.role === 'admin' && (
                        <Badge variant="sand" className="flex items-center gap-1">
                          <ShieldCheck size={10} /> Admin
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-ink">{c.email}</p>
                    <p className="text-2xs text-ash">{c.phone || '—'}</p>
                  </td>
                  <td className="py-3 px-4 text-ash">{formatDate(c.created_at)}</td>
                  <td className="py-3 px-4 font-semibold">{c.order_count}</td>
                  <td className="py-3 px-4 font-semibold">{formatPrice(c.total_spent)}</td>
                  <td className="py-3 px-4 text-right">
                    <Link to={`/admin/customers/${c.id}`} className="btn-icon inline-flex" title="View Customer">
                      <Eye size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
