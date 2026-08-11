import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, Check } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Skeleton } from '@/components/ui'

interface VariantWithProduct {
  id: string
  size: string
  color_name: string
  color_hex: string
  sku: string
  stock_qty: number
  product: { id: string; name: string }
}

export default function AdminInventory() {
  const queryClient = useQueryClient()
  const [editingStock, setEditingStock] = useState<Record<string, number>>({})

  const { data: variants, isLoading } = useQuery({
    queryKey: ['admin-inventory-variants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('product_variants')
        .select('*, product:products(id, name)')
        .order('stock_qty', { ascending: true })

      if (error) throw error
      return (data as unknown as VariantWithProduct[]) ?? []
    },
  })

  const updateStockMutation = useMutation({
    mutationFn: async ({ id, stock_qty }: { id: string; stock_qty: number }) => {
      const { error } = await (supabase.from('product_variants') as any)
        .update({ stock_qty })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-variants'] })
    },
  })

  const handleStockChange = (id: string, qty: number) => {
    setEditingStock((prev) => ({ ...prev, [id]: qty }))
  }

  const handleSaveStock = (id: string) => {
    const qty = editingStock[id]
    if (qty !== undefined) {
      updateStockMutation.mutate({ id, stock_qty: qty })
    }
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-mist pb-4">
        <h1 className="editorial-heading text-3xl font-medium">Inventory & Stock Control</h1>
        <p className="text-xs text-ash mt-1">Per-variant stock levels with low-stock warning indicators.</p>
      </div>

      {isLoading ? (
        <Skeleton count={5} className="h-16" />
      ) : (
        <div className="bg-paper-warm border border-mist overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-mist bg-mist/30 text-ash uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Variant Color</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Stock Level</th>
                <th className="py-3 px-4 text-right">Update Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mist text-ink">
              {variants?.map((v) => {
                const isLowStock = v.stock_qty <= 5
                const currentEditVal = editingStock[v.id] ?? v.stock_qty

                return (
                  <tr key={v.id} className="hover:bg-mist/20 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold">{v.sku}</td>
                    <td className="py-3 px-4 font-medium">{v.product?.name || 'Product'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full border border-mist" style={{ backgroundColor: v.color_hex }} />
                        <span>{v.color_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold uppercase">{v.size}</td>
                    <td className="py-3 px-4">
                      {isLowStock ? (
                        <span className="inline-flex items-center gap-1 text-warning font-semibold bg-warning-bg px-2 py-0.5 rounded-sm">
                          <AlertTriangle size={12} /> {v.stock_qty} left (Low Stock)
                        </span>
                      ) : (
                        <span className="font-semibold text-success">{v.stock_qty} in stock</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="number"
                          value={currentEditVal}
                          onChange={(e) => handleStockChange(v.id, parseInt(e.target.value) || 0)}
                          className="input-base w-20 text-xs text-center py-1"
                        />
                        <button
                          onClick={() => handleSaveStock(v.id)}
                          className="btn-icon text-success hover:bg-success-bg"
                          title="Save Stock"
                        >
                          <Check size={14} />
                        </button>
                      </div>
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
