import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuthContext } from '@/contexts/AuthContext'
import type { Wishlist, ProductWithDetails } from '@/types/database'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { Skeleton, EmptyState, Button } from '@/components/ui'

interface WishlistItemEnriched extends Wishlist {
  product: ProductWithDetails
}

export default function AccountWishlist() {
  const { user } = useAuthContext()
  const queryClient = useQueryClient()

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['user-wishlist', user?.id],
    queryFn: async () => {
      if (!user) return []
      const { data } = await supabase
        .from('wishlists')
        .select('*, product:products(*, images:product_images(*), variants:product_variants(*))')
        .eq('user_id', user.id)

      return (data as WishlistItemEnriched[]) ?? []
    },
    enabled: !!user,
  })

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('wishlists').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-wishlist'] })
    },
  })

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="border-b border-mist pb-4">
        <span className="label-caps">Account</span>
        <h1 className="editorial-heading text-3xl mt-1">Saved Wishlist</h1>
      </div>

      {isLoading ? (
        <Skeleton count={2} className="h-32" />
      ) : wishlist?.length === 0 ? (
        <EmptyState
          icon={<Heart size={40} />}
          title="Your wishlist is empty"
          description="Save your favorite pieces here to review or buy later."
          action={
            <Link to="/catalog">
              <Button variant="primary" size="sm">Explore Collection</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist?.map((item) => {
            const p = item.product
            const img = p.images?.find((i) => i.is_primary) ?? p.images?.[0]
            return (
              <div key={item.id} className="bg-paper-warm border border-mist flex flex-col group relative">
                <button
                  onClick={() => removeMutation.mutate(item.id)}
                  aria-label="Remove from wishlist"
                  className="absolute top-2 right-2 z-10 p-1.5 bg-paper-pure/80 hover:bg-danger-bg text-ash hover:text-danger rounded-full transition-colors"
                >
                  <Trash2 size={14} />
                </button>

                <Link to={`/products/${p.slug}`} className="aspect-product bg-mist overflow-hidden block">
                  {img ? (
                    <img
                      src={getImageUrl(img.storage_path)}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-mist" />
                  )}
                </Link>

                <div className="p-4 flex flex-col flex-1">
                  <Link to={`/products/${p.slug}`} className="font-medium text-sm text-ink hover:text-sand-dark transition-colors">
                    {p.name}
                  </Link>
                  <p className="font-semibold text-sm mt-1">{formatPrice(p.base_price)}</p>
                  <div className="mt-auto pt-3">
                    <Link to={`/products/${p.slug}`}>
                      <Button variant="secondary" size="sm" className="w-full">
                        View Product
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
