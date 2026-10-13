import Image from 'next/image'
import Link from 'next/link'
import { Star } from 'lucide-react'
import type { BookWithGenres } from '@/types'
import { Badge } from '@/components/ui/badge'
import { cn, formatRating, truncate } from '@/lib/utils'

interface BookCardProps {
  book: BookWithGenres
  className?: string
}

export function BookCard({ book, className }: BookCardProps) {
  const coverUrl = book.cover_image_path
    ? book.cover_image_path.startsWith('http')
      ? book.cover_image_path
      : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/book-covers/${book.cover_image_path}`
    : null

  const hasRatings = book.rating_count > 0

  return (
    <Link
      href={`/books/${book.slug}`}
      className={cn('book-card block group rounded-xl overflow-hidden bg-card border border-border/60 shadow-sm h-full', className)}
      aria-label={`View ${book.title} by ${book.author}`}
    >
      {/* Cover image */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-muted-foreground">
            <div className="text-4xl" aria-hidden="true">📚</div>
            <p className="text-xs font-medium leading-tight line-clamp-3">{book.title}</p>
          </div>
        )}

        {/* Genre overlay badge */}
        {book.genres?.[0] && (
          <div className="absolute top-2 left-2">
            <span className="rounded-full bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium text-white">
              {book.genres[0].name}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 p-3">
        {/* Title */}
        <h3 className="font-serif text-sm font-semibold leading-snug line-clamp-2 text-foreground group-hover:text-primary transition-colors">
          {book.title}
        </h3>

        {/* Author */}
        <p className="text-xs text-muted-foreground line-clamp-1">
          by {book.author}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-0.5" aria-label={hasRatings ? `Rated ${formatRating(book.average_rating)} out of 5, ${book.rating_count} ratings` : 'No ratings yet'}>
          <StarRatingDisplay rating={book.average_rating} size="xs" />
          {hasRatings ? (
            <span className="text-xs text-muted-foreground">
              {formatRating(book.average_rating)} ({book.rating_count})
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">No ratings</span>
          )}
        </div>

        {/* Description snippet */}
        {book.short_summary && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mt-0.5">
            {truncate(book.short_summary, 100)}
          </p>
        )}

        {/* Genre tags */}
        {book.genres && book.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {book.genres.slice(0, 2).map((g) => (
              <Badge key={g.id} variant="secondary" className="text-[10px] px-1.5 py-0">
                {g.name}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

// ─── Star Rating Display (read-only) ─────────────────────────────────────────

interface StarRatingDisplayProps {
  rating: number
  size?: 'xs' | 'sm' | 'md'
  className?: string
}

export function StarRatingDisplay({ rating, size = 'sm', className }: StarRatingDisplayProps) {
  const sizeClass = { xs: 'h-3 w-3', sm: 'h-4 w-4', md: 'h-5 w-5' }[size]

  return (
    <div className={cn('flex items-center gap-0.5', className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating)
        return (
          <Star
            key={star}
            className={cn(sizeClass, filled ? 'star-filled' : 'star-empty')}
          />
        )
      })}
    </div>
  )
}

// ─── Book Card Skeleton ───────────────────────────────────────────────────────

export function BookCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-border/60 bg-card">
      <div className="skeleton aspect-[2/3] w-full" />
      <div className="p-3 flex flex-col gap-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-4/5 rounded" />
      </div>
    </div>
  )
}
