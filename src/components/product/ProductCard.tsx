import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, ShoppingBag } from 'lucide-react'
import type { ProductWithDetails } from '@/types/database'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { useCartStore, buildCartItem } from '@/stores/cartStore'
import { useAuthContext } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Badge } from '@/components/ui'
import { toast } from '@/stores/toastStore'

interface ProductCardProps {
  product: ProductWithDetails
}

export function ProductCard({ product }: ProductCardProps) {
  const [hovered, setHovered] = useState(false)
  const navigate = useNavigate()
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)
  const { user } = useAuthContext()
  const queryClient = useQueryClient()

  const { data: wishlistIds } = useQuery({
    queryKey: ['user-wishlist-ids', user?.id],
    queryFn: async () => {
      const { data } = await (supabase.from('wishlists') as any).select('product_id').eq('user_id', user!.id)
      return new Set((data ?? []).map((w: { product_id: string }) => w.product_id))
    },
    enabled: !!user,
    staleTime: 30_000,
  })
  const isWishlisted = wishlistIds?.has(product.id) ?? false

  const toggleWishlist = useMutation({
    mutationFn: async () => {
      if (isWishlisted) {
        await supabase.from('wishlists').delete().eq('user_id', user!.id).eq('product_id', product.id)
      } else {
        await (supabase.from('wishlists') as any).insert({ user_id: user!.id, product_id: product.id })
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-wishlist-ids', user?.id] })
      queryClient.invalidateQueries({ queryKey: ['user-wishlist', user?.id] })
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    },
  })

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/auth/login')
      return
    }
    toggleWishlist.mutate()
  }

  const primaryImage =
    product.images?.find((img) => img.is_primary) ??
    product.images?.[0]

  const secondaryImage =
    product.images?.find((img) => !img.is_primary) ??
    primaryImage

  // Check discount
  const isSale = product.compare_at_price && product.compare_at_price > product.base_price
  const discountPercent = isSale
    ? Math.round(((product.compare_at_price! - product.base_price) / product.compare_at_price!) * 100)
    : 0

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const firstVariant = product.variants?.[0]
    if (!firstVariant) return

    const cartItem = buildCartItem(firstVariant, product, product.images ?? [], 1)
    addItem(cartItem)
    openCart()
    toast.success(`${product.name} added to bag`)
  }

  return (
    <div
      className="group relative flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image container */}
      <Link to={`/products/${product.slug}`} className="product-card mb-4 block">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {isSale && <Badge variant="danger">-{discountPercent}%</Badge>}
          {product.is_featured && <Badge variant="sand">Featured</Badge>}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 z-10 p-2 rounded-full bg-paper-pure/80 backdrop-blur-sm transition-all duration-200 hover:scale-110 ${
            isWishlisted ? 'text-danger opacity-100' : 'text-ink opacity-0 group-hover:opacity-100'
          }`}
        >
          <Heart size={16} className={isWishlisted ? 'fill-danger' : ''} />
        </button>

        {/* Image Swap */}
        <div className="relative w-full aspect-product overflow-hidden bg-mist">
          {primaryImage ? (
            <img
              src={getImageUrl(hovered && secondaryImage ? secondaryImage.storage_path : primaryImage.storage_path)}
              alt={primaryImage.alt_text || product.name}
              className="product-card-image"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-mist flex items-center justify-center text-ash text-xs uppercase">
              No Image
            </div>
          )}
        </div>

        {/* Quick Add Overlay */}
        <button
          onClick={handleQuickAdd}
          className="absolute bottom-0 inset-x-0 bg-ink text-paper-pure text-xs uppercase tracking-widest font-semibold
                     py-3 flex items-center justify-center gap-2 transform translate-y-full group-hover:translate-y-0
                     transition-transform duration-300 ease-out-expo"
        >
          <ShoppingBag size={14} /> Quick Add
        </button>
      </Link>

      {/* Info */}
      <div className="flex flex-col flex-1">
        <span className="text-2xs uppercase tracking-widest text-ash mb-1">
          {product.brand || product.gender}
        </span>
        <Link
          to={`/products/${product.slug}`}
          className="font-medium text-sm text-ink hover:text-sand-dark transition-colors line-clamp-1 mb-1.5"
        >
          {product.name}
        </Link>

        {/* Colors available swatches */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {Array.from(new Set(product.variants.map((v) => v.color_hex))).map((hex) => (
              <span
                key={hex}
                className="w-2.5 h-2.5 rounded-full border border-mist"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}

        {/* Price */}
        <div className="mt-auto flex items-center gap-2 text-sm font-semibold">
          <span className="text-ink">{formatPrice(product.base_price)}</span>
          {isSale && (
            <span className="text-ash line-through text-xs font-normal">
              {formatPrice(product.compare_at_price!)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
