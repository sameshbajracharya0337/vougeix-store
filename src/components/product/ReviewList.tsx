import { Star, CheckCircle } from 'lucide-react'
import type { Review } from '@/types/database'
import { formatDate } from '@/lib/utils'

interface ReviewListProps {
  reviews: Review[]
}

export function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="py-8 text-center text-ash text-sm">
        No reviews yet. Be the first to leave a review for this piece!
      </div>
    )
  }

  // Calculate average rating
  const avgRating = (
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  ).toFixed(1)

  return (
    <div className="space-y-8">
      {/* Summary Header */}
      <div className="flex items-center gap-6 p-6 bg-paper-warm border border-mist">
        <div className="text-center">
          <p className="font-display text-4xl font-medium text-ink">{avgRating}</p>
          <div className="flex items-center justify-center gap-0.5 my-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={14}
                className={i < Math.round(Number(avgRating)) ? 'fill-sand text-sand' : 'text-mist-dark'}
              />
            ))}
          </div>
          <p className="text-xs text-ash">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
        </div>

        <div className="flex-1 space-y-1.5 border-l border-mist pl-6">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = reviews.filter((r) => r.rating === stars).length
            const percent = Math.round((count / reviews.length) * 100)
            return (
              <div key={stars} className="flex items-center gap-3 text-xs text-ash">
                <span className="w-3">{stars}</span>
                <Star size={10} className="fill-ash text-ash" />
                <div className="flex-1 h-1.5 bg-mist rounded-full overflow-hidden">
                  <div className="h-full bg-sand" style={{ width: `${percent}%` }} />
                </div>
                <span className="w-8 text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review items */}
      <div className="divide-y divide-mist">
        {reviews.map((rev) => (
          <div key={rev.id} className="py-6 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < rev.rating ? 'fill-sand text-sand' : 'text-mist-dark'}
                  />
                ))}
              </div>
              <span className="text-xs text-ash">{formatDate(rev.created_at)}</span>
            </div>

            <h4 className="font-medium text-sm text-ink">{rev.title}</h4>
            <p className="text-sm text-ash leading-relaxed">{rev.comment}</p>

            <div className="flex items-center gap-3 pt-1">
              {rev.reviewer?.full_name && (
                <span className="text-2xs font-semibold uppercase tracking-wider text-ink">
                  {rev.reviewer.full_name}
                </span>
              )}
              {rev.is_verified_purchase && (
                <div className="flex items-center gap-1 text-2xs text-success font-semibold uppercase tracking-wider">
                  <CheckCircle size={12} /> Verified Purchase
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
