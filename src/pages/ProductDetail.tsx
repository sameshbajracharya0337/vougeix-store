import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ShoppingBag, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { ProductWithDetails, ProductVariant, Review } from '@/types/database'
import { ProductGallery } from '@/components/product/ProductGallery'
import { VariantPicker } from '@/components/product/VariantPicker'
import { SizeGuide } from '@/components/product/SizeGuide'
import { ReviewList } from '@/components/product/ReviewList'
import { ProductCard } from '@/components/product/ProductCard'
import { formatPrice } from '@/lib/utils'
import { useCartStore, buildCartItem } from '@/stores/cartStore'
import { useUIStore } from '@/stores/uiStore'
import { useAuthContext } from '@/contexts/AuthContext'
import { Button, Skeleton, ErrorState } from '@/components/ui'
import { toast } from '@/stores/toastStore'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const { sizeGuideOpen, openSizeGuide, closeSizeGuide } = useUIStore()
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)
  const { user } = useAuthContext()
  const queryClient = useQueryClient()

  // Fetch product by slug
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*), variants:product_variants(*), images:product_images(*)')
        .eq('slug', slug || '')
        .single()

      if (error) throw error
      const prod = data as ProductWithDetails

      // Auto-select first in-stock variant
      const firstInStock = prod.variants?.find((v) => v.stock_qty > 0) ?? prod.variants?.[0]
      if (firstInStock) setSelectedVariant(firstInStock)

      return prod
    },
    enabled: !!slug,
  })

  useDocumentTitle(product?.name)

  // Fetch reviews for product
  const { data: reviews } = useQuery({
    queryKey: ['product-reviews', product?.id],
    queryFn: async () => {
      if (!product?.id) return []
      const { data } = await supabase
        .from('reviews')
        .select('*, reviewer:profiles(full_name)')
        .eq('product_id', product.id)
        .eq('is_visible', true)
        .order('created_at', { ascending: false })
      return (data as Review[]) ?? []
    },
    enabled: !!product?.id,
  })

  // Wishlist state for this product
  const { data: wishlistIds } = useQuery({
    queryKey: ['user-wishlist-ids', user?.id],
    queryFn: async () => {
      const { data } = await (supabase.from('wishlists') as any).select('product_id').eq('user_id', user!.id)
      return new Set((data ?? []).map((w: { product_id: string }) => w.product_id))
    },
    enabled: !!user,
    staleTime: 30_000,
  })
  const isWishlisted = !!product && (wishlistIds?.has(product.id) ?? false)

  const toggleWishlist = useMutation({
    mutationFn: async () => {
      if (!product) return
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

  const handleToggleWishlist = () => {
    if (!user) {
      navigate('/auth/login')
      return
    }
    toggleWishlist.mutate()
  }

  // Fetch related products in same category
  const { data: relatedProducts } = useQuery({
    queryKey: ['related-products', product?.category_id, product?.id],
    queryFn: async () => {
      if (!product?.category_id) return []
      let query = supabase
        .from('products')
        .select('*, category:categories(*), variants:product_variants(*), images:product_images(*)')
        .eq('category_id', product.category_id)
        .eq('is_active', true)
        .neq('id', product.id)
        .limit(4)

      if (product.gender !== 'unisex') {
        query = query.or(`gender.eq.${product.gender},gender.eq.unisex`)
      }

      const { data } = await query
      return (data as ProductWithDetails[]) ?? []
    },
    enabled: !!product?.category_id,
  })

  if (isLoading) {
    return (
      <div className="container-page py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-product w-full" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return <ErrorState message="Product not found or unavailable." />
  }

  const currentPrice = selectedVariant?.price_override ?? product.base_price
  const isOutOfStock = !selectedVariant || selectedVariant.stock_qty <= 0

  const handleAddToCart = () => {
    if (!selectedVariant) return
    const cartItem = buildCartItem(selectedVariant, product, product.images ?? [], 1)
    addItem(cartItem)
    openCart()
    toast.success(`${product.name} added to bag`)
  }

  return (
    <div className="container-page py-10 space-y-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ash uppercase tracking-wider">
        <Link to="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-ink">Catalog</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/catalog/${product.category.slug}`} className="hover:text-ink">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-ink font-semibold">{product.name}</span>
      </nav>

      {/* Main product view */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Gallery */}
        <ProductGallery
          images={product.images ?? []}
          selectedColor={selectedVariant?.color_name}
        />

        {/* Product Details & Actions */}
        <div className="space-y-8">
          <div>
            <span className="label-caps">{product.brand || 'VOGUE.IX'}</span>
            <h1 className="font-display text-3xl md:text-4xl font-medium text-ink mt-1">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-3">
              <span className="font-display text-2xl font-semibold text-ink">
                {formatPrice(currentPrice)}
              </span>
              {product.compare_at_price && product.compare_at_price > currentPrice && (
                <span className="text-ash line-through text-base">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-ash leading-relaxed border-t border-mist pt-6">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div className="border-t border-mist pt-6">
            <VariantPicker
              variants={product.variants ?? []}
              selectedVariant={selectedVariant}
              onSelectVariant={setSelectedVariant}
              onOpenSizeGuide={openSizeGuide}
            />
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-4">
            <Button
              id="add-to-cart-btn"
              variant="primary"
              size="lg"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              leftIcon={<ShoppingBag size={18} />}
              className="w-full"
            >
              {isOutOfStock ? 'Sold Out' : 'Add to Bag'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={handleToggleWishlist}
              leftIcon={<Heart size={18} className={isWishlisted ? 'fill-danger text-danger' : ''} />}
              className="w-full"
            >
              {isWishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
            </Button>
          </div>

          {/* Product Info Accordion / Guarantees */}
          <div className="border-t border-mist pt-6 space-y-4 text-xs text-ash">
            {product.material && (
              <div>
                <span className="font-semibold uppercase tracking-wider text-ink block mb-0.5">Composition</span>
                <p>{product.material}</p>
              </div>
            )}
            {product.care_instructions && (
              <div>
                <span className="font-semibold uppercase tracking-wider text-ink block mb-0.5">Care Instructions</span>
                <p>{product.care_instructions}</p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-mist text-center">
              <div className="flex flex-col items-center gap-1">
                <Truck size={18} className="text-sand-dark" />
                <span>Express Shipping</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck size={18} className="text-sand-dark" />
                <span>Authentic Guarantee</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RefreshCw size={18} className="text-sand-dark" />
                <span>30-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-mist pt-16 space-y-8">
        <h2 className="editorial-heading text-2xl md:text-3xl">Customer Reviews</h2>
        <ReviewList reviews={reviews ?? []} />
      </section>

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="border-t border-mist pt-16 space-y-8">
          <h2 className="editorial-heading text-2xl md:text-3xl">You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <SizeGuide open={sizeGuideOpen} onClose={closeSizeGuide} />
    </div>
  )
}
