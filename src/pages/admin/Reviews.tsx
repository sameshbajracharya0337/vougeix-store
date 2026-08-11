import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Star, Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Review } from '@/types/database'
import { formatDate } from '@/lib/utils'
import { Skeleton, Badge } from '@/components/ui'

interface ReviewEnriched extends Review {
  product: { name: string }
}

export default function AdminReviews() {
  const queryClient = useQueryClient()

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, product:products(name)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data as unknown as ReviewEnriched[]) ?? []
    },
  })

  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ id, is_visible }: { id: string; is_visible: boolean }) => {
      const { error } = await (supabase.from('reviews') as any)
        .update({ is_visible: !is_visible })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] })
    },
  })

  return (
    <div className="space-y-8">
      <div className="border-b border-mist pb-4">
        <h1 className="editorial-heading text-3xl font-medium">Review Moderation</h1>
        <p className="text-xs text-ash mt-1">Approve, hide, or moderate customer ratings and comments.</p>
      </div>

      {isLoading ? (
        <Skeleton count={4} className="h-20" />
      ) : (
        <div className="bg-paper-warm border border-mist divide-y divide-mist">
          {reviews?.map((r) => (
            <div key={r.id} className="p-6 flex items-start justify-between gap-6">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={i < r.rating ? 'fill-sand text-sand' : 'text-mist-dark'}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-sm text-ink">{r.title}</span>
                  <span className="text-xs text-ash">on {r.product?.name || 'Product'}</span>
                  <span className="text-2xs text-ash">· {formatDate(r.created_at)}</span>
                </div>

                <p className="text-xs text-ash leading-relaxed max-w-2xl">{r.comment}</p>

                {r.is_verified_purchase && (
                  <Badge variant="success" className="text-2xs">Verified Purchase</Badge>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Badge variant={r.is_visible ? 'success' : 'mist'}>
                  {r.is_visible ? 'Visible' : 'Hidden'}
                </Badge>

                <button
                  onClick={() => toggleVisibilityMutation.mutate({ id: r.id, is_visible: r.is_visible })}
                  className="btn-secondary btn-sm inline-flex items-center gap-1.5"
                >
                  {r.is_visible ? (
                    <>
                      <EyeOff size={14} /> Hide
                    </>
                  ) : (
                    <>
                      <Eye size={14} /> Show
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
