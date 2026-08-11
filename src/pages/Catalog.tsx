import { useState, useMemo } from 'react'
import { useSearchParams, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Filter, SlidersHorizontal, X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { ProductWithDetails, Category } from '@/types/database'
import { ProductCard } from '@/components/product/ProductCard'
import { Skeleton, Select, EmptyState, Button } from '@/components/ui'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'OS']
const COLORS = [
  { name: 'Black', hex: '#0f0f0f' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Sand / Beige', hex: '#c9b49a' },
  { name: 'Navy / Blue', hex: '#1a2b4c' },
  { name: 'Grey', hex: '#708090' },
]
const PRICE_RANGES: { value: string; label: string; min: number; max: number | null }[] = [
  { value: 'under-50', label: 'Under $50', min: 0, max: 50 },
  { value: '50-100', label: '$50 – $100', min: 50, max: 100 },
  { value: '100-200', label: '$100 – $200', min: 100, max: 200 },
  { value: '200-plus', label: '$200 & Above', min: 200, max: null },
]

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { category: categoryParam } = useParams<{ category?: string }>()
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)

  // Read filter params
  const currentGender = searchParams.get('gender') || ''
  const currentSort = searchParams.get('sort') || 'newest'
  const currentSearch = searchParams.get('q') || ''
  const currentPrice = searchParams.get('price') || ''
  const selectedSizes = useMemo(() => searchParams.getAll('size'), [searchParams])
  const selectedColors = useMemo(() => searchParams.getAll('color'), [searchParams])
  const activePriceRange = useMemo(
    () => PRICE_RANGES.find((r) => r.value === currentPrice),
    [currentPrice]
  )

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('sort_order')
      return (data as Category[]) ?? []
    },
  })

  // Fetch products
  const { data: products, isLoading, error } = useQuery({
    queryKey: ['catalog-products', categoryParam, currentGender, currentSort, currentSearch, currentPrice],
    queryFn: async () => {
      let query = supabase
        .from('products')
        .select('*, category:categories(*), variants:product_variants(*), images:product_images(*)')
        .eq('is_active', true)

      if (currentGender) {
        query = query.or(`gender.eq.${currentGender},gender.eq.unisex`)
      }

      if (activePriceRange) {
        query = query.gte('base_price', activePriceRange.min)
        if (activePriceRange.max !== null) query = query.lte('base_price', activePriceRange.max)
      }

      if (categoryParam) {
        // Find category ID by slug
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', categoryParam)
          .single()

        if (cat) {
          query = query.eq('category_id', (cat as any).id)
        }
      }

      if (currentSearch) {
        query = query.ilike('name', `%${currentSearch}%`)
      }

      // Sort
      if (currentSort === 'price_asc') query = query.order('base_price', { ascending: true })
      else if (currentSort === 'price_desc') query = query.order('base_price', { ascending: false })
      else query = query.order('created_at', { ascending: false })

      const { data, error } = await query
      if (error) throw error
      return (data as ProductWithDetails[]) ?? []
    },
  })

  // Client-side filtering for size/color variants
  const filteredProducts = useMemo(() => {
    if (!products) return []
    return products.filter((p) => {
      if (selectedSizes.length > 0) {
        const hasSize = p.variants?.some((v) => selectedSizes.includes(v.size))
        if (!hasSize) return false
      }
      if (selectedColors.length > 0) {
        const hasColor = p.variants?.some((v) =>
          selectedColors.some((c) => v.color_name.toLowerCase().includes(c.toLowerCase()))
        )
        if (!hasColor) return false
      }
      return true
    })
  }, [products, selectedSizes, selectedColors])

  const handleToggleFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams)
    const existing = newParams.getAll(key)
    newParams.delete(key)

    if (existing.includes(value)) {
      existing.filter((v) => v !== value).forEach((v) => newParams.append(key, v))
    } else {
      [...existing, value].forEach((v) => newParams.append(key, v))
    }
    setSearchParams(newParams)
  }

  const handlePriceChange = (value: string) => {
    const newParams = new URLSearchParams(searchParams)
    if (currentPrice === value) newParams.delete('price')
    else newParams.set('price', value)
    setSearchParams(newParams)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set('sort', e.target.value)
    setSearchParams(newParams)
  }

  const clearAllFilters = () => {
    setSearchParams({})
  }

  const FilterContent = () => (
    <>
      <div className="flex items-center justify-between border-b border-mist pb-3">
        <span className="font-semibold text-xs uppercase tracking-widest text-ink flex items-center gap-2">
          <Filter size={14} /> Filters
        </span>
        {(selectedSizes.length > 0 || selectedColors.length > 0 || currentGender || currentPrice) && (
          <button onClick={clearAllFilters} className="text-2xs uppercase tracking-widest text-ash hover:text-danger">
            Clear All
          </button>
        )}
      </div>

      {/* Gender Filter */}
      <div className="space-y-3 mt-6">
        <h4 className="label-base">Gender</h4>
        <div className="space-y-1.5 text-sm">
          {['women', 'men', 'unisex'].map((g) => (
            <button
              key={g}
              onClick={() => {
                const newParams = new URLSearchParams(searchParams)
                if (currentGender === g) newParams.delete('gender')
                else newParams.set('gender', g)
                setSearchParams(newParams)
              }}
              className={`block w-full text-left py-1 capitalize transition-colors ${
                currentGender === g ? 'text-ink font-semibold' : 'text-ash hover:text-ink'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="space-y-3 mt-6">
        <h4 className="label-base">Price</h4>
        <div className="space-y-1.5 text-sm">
          {PRICE_RANGES.map((range) => (
            <button
              key={range.value}
              onClick={() => handlePriceChange(range.value)}
              className={`block w-full text-left py-1 transition-colors ${
                currentPrice === range.value ? 'text-ink font-semibold' : 'text-ash hover:text-ink'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size Filter */}
      <div className="space-y-3 mt-6">
        <h4 className="label-base">Size</h4>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZES.map((sz) => {
            const active = selectedSizes.includes(sz)
            return (
              <button
                key={sz}
                onClick={() => handleToggleFilter('size', sz)}
                className={`py-2 text-xs font-semibold border transition-colors ${
                  active ? 'border-ink bg-ink text-paper-pure' : 'border-mist text-ink hover:border-ink'
                }`}
              >
                {sz}
              </button>
            )
          })}
        </div>
      </div>

      {/* Color Filter */}
      <div className="space-y-3 mt-6">
        <h4 className="label-base">Color</h4>
        <div className="space-y-2">
          {COLORS.map((col) => {
            const active = selectedColors.includes(col.name)
            return (
              <button
                key={col.name}
                onClick={() => handleToggleFilter('color', col.name)}
                className="flex items-center gap-3 w-full text-left py-1 text-sm text-ash hover:text-ink"
              >
                <span
                  className={`w-4 h-4 rounded-full border ${
                    active ? 'ring-2 ring-sand border-ink' : 'border-mist'
                  }`}
                  style={{ backgroundColor: col.hex }}
                />
                <span className={active ? 'font-semibold text-ink' : ''}>{col.name}</span>
              </button>
            )
          })}
        </div>
      </div>
    </>
  )

  return (
    <div className="container-page py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-mist pb-6">
        <div>
          <span className="label-caps">Collection</span>
          <h1 className="editorial-heading text-3xl md:text-5xl mt-1">
            {categoryParam
              ? categories?.find((c) => c.slug === categoryParam)?.name || 'Catalog'
              : currentGender
              ? `${currentGender.toUpperCase()}'S COLLECTION`
              : currentSearch
              ? `Results for "${currentSearch}"`
              : 'All Products'}
          </h1>
          <p className="text-xs text-ash mt-2">
            Showing {filteredProducts.length} pieces
          </p>
        </div>

        {/* Sorting & Filter Trigger */}
        <div className="flex items-center gap-4">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<SlidersHorizontal size={14} />}
            onClick={() => setFilterDrawerOpen(true)}
            className="md:hidden"
          >
            Filters
          </Button>

          <div className="w-48">
            <Select
              value={currentSort}
              onChange={handleSortChange}
              options={[
                { value: 'newest', label: 'Newest Arrivals' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-10">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-64 shrink-0 space-y-8">
          <FilterContent />
        </aside>

        {/* Mobile Filter Drawer */}
        {filterDrawerOpen && (
          <>
            <div
              className="fixed inset-0 bg-ink/40 z-40 md:hidden"
              onClick={() => setFilterDrawerOpen(false)}
            />
            <div className="fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] bg-paper-pure border-l border-mist md:hidden overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-6">
                <span className="font-semibold text-sm uppercase tracking-widest text-ink">Filters</span>
                <button
                  className="btn-icon -mr-2"
                  onClick={() => setFilterDrawerOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>
              <FilterContent />
              <Button
                variant="primary"
                size="sm"
                className="w-full mt-8"
                onClick={() => setFilterDrawerOpen(false)}
              >
                Show {filteredProducts.length} Results
              </Button>
            </div>
          </>
        )}

        {/* Product Grid */}
        <main className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <Skeleton count={6} className="h-96" />
            </div>
          ) : error ? (
            <EmptyState title="Failed to load products" description="Please try refreshing the page." />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title="No pieces found"
              description="Try adjusting your filters or search terms."
              action={<Button variant="secondary" size="sm" onClick={clearAllFilters}>Reset Filters</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
