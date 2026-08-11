import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Edit, Archive, CheckCircle, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { ProductWithDetails } from '@/types/database'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { Button, Skeleton, Badge } from '@/components/ui'

export default function AdminProducts() {
  const queryClient = useQueryClient()

  const { data: products, isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*), variants:product_variants(*), images:product_images(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as ProductWithDetails[]) ?? []
    },
  })

  const toggleArchiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await (supabase.from('products') as any).update({ is_active: !is_active }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    },
  })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between border-b border-mist pb-4">
        <div>
          <h1 className="editorial-heading text-3xl font-medium">Product Catalog</h1>
          <p className="text-xs text-ash mt-1">Manage styles, variants, pricing, and stock.</p>
        </div>
        <Link to="/admin/products/new">
          <Button variant="primary" size="sm" leftIcon={<Plus size={16} />}>
            New Product
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <Skeleton count={5} className="h-16" />
      ) : (
        <div className="bg-paper-warm border border-mist overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-mist bg-mist/30 text-ash uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Variants</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink">
              {products?.map((p) => {
                const primaryImg = p.images?.find((i) => i.is_primary) ?? p.images?.[0]
                const totalStock = p.variants?.reduce((sum, v) => sum + v.stock_qty, 0) ?? 0

                return (
                  <tr key={p.id} className="hover:bg-mist/20 transition-colors">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <div className="w-10 h-12 bg-mist shrink-0">
                        {primaryImg && <img src={getImageUrl(primaryImg.storage_path)} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{p.name}</p>
                        <p className="text-ash text-2xs uppercase tracking-wider">{p.brand} · {p.gender}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{p.category?.name}</td>
                    <td className="py-3 px-4 font-semibold">{formatPrice(p.base_price)}</td>
                    <td className="py-3 px-4 text-ash">{p.variants?.length ?? 0} variants</td>
                    <td className="py-3 px-4">
                      <span className={totalStock <= 5 ? 'text-warning font-semibold' : 'text-ink font-semibold'}>
                        {totalStock} pcs
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {p.is_active ? (
                        <Badge variant="success"><CheckCircle size={10} /> Active</Badge>
                      ) : (
                        <Badge variant="mist"><EyeOff size={10} /> Archived</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <Link to={`/admin/products/${p.id}/edit`} className="btn-icon inline-flex" title="Edit Product">
                        <Edit size={14} />
                      </Link>
                      <button
                        onClick={() => toggleArchiveMutation.mutate({ id: p.id, is_active: p.is_active })}
                        className="btn-icon inline-flex text-ash hover:text-danger"
                        title={p.is_active ? 'Archive' : 'Unarchive'}
                      >
                        <Archive size={14} />
                      </button>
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
