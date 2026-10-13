'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useToast } from '@/components/ui/toaster'
import { useRouter } from 'next/navigation'

interface StarRatingInputProps {
  bookId: string
  initialRating: number | null
  isAuthenticated: boolean
  onRated?: (newRating: number | null, newAvg: number, newCount: number) => void
}

export function StarRatingInput({ bookId, initialRating, isAuthenticated, onRated }: StarRatingInputProps) {
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)
  const [currentRating, setCurrentRating] = useState<number | null>(initialRating)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  async function submitRating(star: number) {
    if (!isAuthenticated) {
      router.push('/auth/sign-in')
      return
    }

    setLoading(true)
    try {
      const isRemoval = currentRating === star

      const res = await fetch('/api/ratings', {
        method: isRemoval ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, rating: star }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast({ variant: 'destructive', title: 'Rating failed', description: data.error ?? 'Could not save rating.' })
        return
      }

      const newRating = isRemoval ? null : star
      setCurrentRating(newRating)
      onRated?.(newRating, data.averageRating, data.ratingCount)

      toast({
        title: isRemoval ? 'Rating removed' : 'Rating saved',
        description: isRemoval ? 'Your rating has been removed.' : `You rated this book ${star} star${star > 1 ? 's' : ''}.`,
      })
      router.refresh()
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const displayRating = hoveredStar ?? currentRating ?? 0

  return (
    <div>
      <fieldset disabled={loading} className="border-none p-0 m-0">
        <legend className="text-sm font-medium text-foreground mb-2">
          {isAuthenticated
            ? currentRating
              ? `Your rating: ${currentRating} star${currentRating > 1 ? 's' : ''} (click to change or remove)`
              : 'Rate this book'
            : 'Sign in to rate this book'}
        </legend>
        <div className="flex items-center gap-1" role="group" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              aria-pressed={currentRating === star}
              className={cn(
                'star-btn p-0.5 rounded focus-visible:outline-2 focus-visible:outline-primary',
                loading && 'opacity-50 cursor-not-allowed',
                !isAuthenticated && 'cursor-pointer'
              )}
              onClick={() => submitRating(star)}
              onMouseEnter={() => setHoveredStar(star)}
              onMouseLeave={() => setHoveredStar(null)}
            >
              <Star
                className={cn(
                  'h-7 w-7 transition-colors duration-100',
                  star <= displayRating ? 'star-filled' : 'star-empty'
                )}
              />
            </button>
          ))}
        </div>
        {!isAuthenticated && (
          <p className="text-xs text-muted-foreground mt-1">
            <a href="/auth/sign-in" className="underline hover:text-primary">Sign in</a> to leave a rating.
          </p>
        )}
      </fieldset>
    </div>
  )
}
