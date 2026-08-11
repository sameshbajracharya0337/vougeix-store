import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, RefreshCw, Truck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { ProductWithDetails, Category } from '@/types/database'
import { ProductCard } from '@/components/product/ProductCard'
import { Skeleton, Button } from '@/components/ui'

export default function Home() {
  // Fetch featured products
  const { data: featuredProducts, isLoading: loadingFeatured } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, category:categories(*), variants:product_variants(*), images:product_images(*)')
        .eq('is_active', true)
        .eq('is_featured', true)
        .limit(4)

      if (error) throw error
      return data as ProductWithDetails[]
    },
  })

  // Fetch top categories
  const { data: categories } = useQuery({
    queryKey: ['top-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .is('parent_id', null)
        .order('sort_order')

      if (error) throw error
      return data as Category[]
    },
  })

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[85dvh] flex items-center justify-center bg-ink text-paper-pure overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&auto=format&fit=crop"
            alt="VOGUE.IX Editorial Banner"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 container-page text-center max-w-3xl space-y-6">
          <span className="label-caps text-sand font-medium tracking-ultra-wide">
            Autumn / Winter 2026 Collection
          </span>
          <h1 className="font-display text-5xl md:text-7xl font-medium tracking-tight leading-tight">
            Minimalist Elegance. Defined.
          </h1>
          <p className="text-sm md:text-base text-paper-warm/80 max-w-xl mx-auto font-body font-light leading-relaxed">
            Curated wardrobe essentials crafted from pure silk, organic linen, and heavy virgin wools.
            Designed for longevity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/catalog?gender=women">
              <Button variant="sand" size="lg" rightIcon={<ArrowRight size={16} />}>
                Shop Women
              </Button>
            </Link>
            <Link to="/catalog?gender=men">
              <Button variant="secondary" size="lg" className="border-paper-pure text-paper-pure hover:bg-paper-pure hover:text-ink">
                Shop Men
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Values / Banner */}
      <section className="container-page">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-y border-mist">
          <div className="flex items-center gap-4">
            <Truck size={24} className="text-sand-dark shrink-0" />
            <div>
              <h4 className="font-medium text-sm text-ink">Complimentary Delivery</h4>
              <p className="text-xs text-ash mt-0.5">Free standard shipping on orders over $150.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <ShieldCheck size={24} className="text-sand-dark shrink-0" />
            <div>
              <h4 className="font-medium text-sm text-ink">Authentic Craftsmanship</h4>
              <p className="text-xs text-ash mt-0.5">Sourced directly from European textile mills.</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <RefreshCw size={24} className="text-sand-dark shrink-0" />
            <div>
              <h4 className="font-medium text-sm text-ink">Effortless Returns</h4>
              <p className="text-xs text-ash mt-0.5">30-day hassle-free return policy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container-page">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="label-caps">Explore</span>
            <h2 className="editorial-heading text-3xl md:text-4xl mt-1">Shop by Category</h2>
          </div>
          <Link to="/catalog" className="text-xs font-semibold uppercase tracking-widest text-sand-dark hover:text-ink flex items-center gap-1">
            View All <ArrowRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories?.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog/${cat.slug}`}
              className="group relative h-96 overflow-hidden bg-mist"
            >
              {cat.image_url && (
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-transparent" />
              <div className="absolute bottom-8 left-8 text-paper-pure">
                <h3 className="font-display text-2xl font-medium">{cat.name}</h3>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-sand mt-2 group-hover:translate-x-2 transition-transform">
                  Explore <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-page">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="label-caps">Curated</span>
            <h2 className="editorial-heading text-3xl md:text-4xl mt-1">Featured Arrivals</h2>
          </div>
          <Link to="/catalog?sort=newest" className="text-xs font-semibold uppercase tracking-widest text-sand-dark hover:text-ink flex items-center gap-1">
            Browse All <ArrowRight size={12} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loadingFeatured ? (
            <Skeleton count={4} className="h-96" />
          ) : (
            featuredProducts?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* Editorial Banner */}
      <section className="container-page">
        <div className="relative bg-paper-warm border border-mist overflow-hidden flex flex-col lg:flex-row items-center">
          <div className="lg:w-1/2 p-8 md:p-16 space-y-6">
            <span className="label-caps">Sustainable Atelier</span>
            <h2 className="editorial-heading text-3xl md:text-5xl leading-tight">
              Thoughtfully Crafted. Built to Endure.
            </h2>
            <p className="text-sm text-ash leading-relaxed">
              Every garment in our collection is produced in small batches to minimize waste.
              We partner exclusively with certified ethical factories using organic, biodegradable fibers.
            </p>
            <Link to="/catalog">
              <Button variant="primary" className="mt-4">
                Discover Our Craft
              </Button>
            </Link>
          </div>
          <div className="lg:w-1/2 w-full h-80 lg:h-[500px] bg-mist">
            <img
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1000&auto=format&fit=crop"
              alt="Atelier Tailoring"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
