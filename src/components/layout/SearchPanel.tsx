import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, ArrowRight } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { supabase } from '@/lib/supabase'
import type { Product, ProductImage } from '@/types/database'

interface SearchResult extends Product {
  images: ProductImage[]
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function SearchPanel() {
  const { searchOpen, closeSearch } = useUIStore()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 300)
  const navigate = useNavigate()

  const search = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    const { data } = await supabase
      .from('products')
      .select('*, images:product_images(*)')
      .eq('is_active', true)
      .ilike('name', `%${q}%`)
      .limit(8)
    setResults((data as SearchResult[]) ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { search(debouncedQuery) }, [debouncedQuery, search])

  useEffect(() => {
    if (!searchOpen) {
      setQuery('')
      setResults([])
    }
  }, [searchOpen])

  // Keyboard: Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [closeSearch])

  const handleSelect = (slug: string) => {
    navigate(`/products/${slug}`)
    closeSearch()
    setQuery('')
  }

  const handleFullSearch = () => {
    if (!query.trim()) return
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`)
    closeSearch()
    setQuery('')
  }

  if (!searchOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 z-40 animate-fade-in"
        onClick={closeSearch}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="fixed top-0 left-0 right-0 z-50 bg-paper-pure border-b border-mist shadow-modal animate-slide-up"
        role="search"
        aria-label="Site search"
      >
        <div className="container-page py-6">
          <div className="flex items-center gap-3">
            <Search size={20} className="text-ash shrink-0" aria-hidden="true" />
            <input
              id="search-input"
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFullSearch()}
              placeholder="Search for products, brands, styles…"
              className="flex-1 bg-transparent text-lg text-ink placeholder:text-mist-dark
                         focus:outline-none"
              aria-label="Search query"
              aria-autocomplete="list"
              aria-controls="search-results"
            />
            <button
              onClick={closeSearch}
              aria-label="Close search"
              className="btn-icon"
            >
              <X size={20} />
            </button>
          </div>

          {/* Results */}
          {(results.length > 0 || loading) && (
            <div id="search-results" className="mt-4" role="listbox">
              {loading ? (
                <div className="py-4 flex justify-center">
                  <div className="w-5 h-5 border-2 border-mist border-t-sand rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-mist/50">
                    {results.map((product) => {
                      const img = product.images?.find((i) => i.is_primary) ?? product.images?.[0]
                      return (
                        <li key={product.id}>
                          <button
                            role="option"
                            aria-selected="false"
                            onClick={() => handleSelect(product.slug)}
                            className="w-full flex items-center gap-4 py-3 hover:bg-paper-warm transition-colors text-left"
                          >
                            {img && (
                              <img
                                src={img.storage_path}
                                alt={img.alt_text}
                                className="w-12 h-16 object-cover bg-mist shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-ink truncate">{product.name}</p>
                              <p className="text-xs text-ash mt-0.5">{product.brand}</p>
                            </div>
                            <p className="text-sm font-semibold text-ink shrink-0">
                              ${product.base_price.toFixed(2)}
                            </p>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                  <button
                    onClick={handleFullSearch}
                    className="flex items-center gap-2 mt-3 text-xs uppercase tracking-widest text-sand-dark
                               hover:text-ink font-semibold transition-colors"
                  >
                    See all results for "{query}"
                    <ArrowRight size={12} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
