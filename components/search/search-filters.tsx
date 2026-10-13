'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useTransition } from 'react'
import type { GenreWithCount } from '@/types'
import type { SearchInput } from '@/lib/validation/schemas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface SearchFiltersProps {
  genres: GenreWithCount[]
  currentParams: Partial<SearchInput>
}

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'newest', label: 'Newest First' },
  { value: 'top_rated', label: 'Top Rated' },
  { value: 'popular', label: 'Most Popular' },
]

const FORMAT_OPTIONS = [
  { value: '', label: 'All Formats' },
  { value: 'epub', label: 'EPUB' },
  { value: 'pdf', label: 'PDF' },
  { value: 'mobi', label: 'MOBI' },
]

export function SearchFilters({ genres, currentParams }: SearchFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      params.delete('page') // reset to page 1 on filter change
      startTransition(() => {
        router.push(`/explore?${params.toString()}`)
      })
    },
    [router, searchParams]
  )

  function clearAll() {
    startTransition(() => {
      router.push('/explore')
    })
  }

  const hasFilters = !!(currentParams.q || currentParams.genre || currentParams.language || currentParams.format || (currentParams.sort && currentParams.sort !== 'relevance'))

  return (
    <div className="space-y-6">
      {/* Search input */}
      <div>
        <Label htmlFor="filter-search" className="mb-2 block text-sm font-semibold">Search</Label>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.target as HTMLFormElement
            const input = form.elements.namedItem('q') as HTMLInputElement
            updateParam('q', input.value)
          }}
          className="flex gap-2"
        >
          <Input
            id="filter-search"
            name="q"
            type="search"
            defaultValue={currentParams.q ?? ''}
            placeholder="Title, author, ISBN…"
            maxLength={200}
            className="text-sm"
          />
          <Button type="submit" size="sm" variant="outline">Go</Button>
        </form>
      </div>

      {/* Sort */}
      <div>
        <fieldset>
          <legend className="text-sm font-semibold mb-2">Sort by</legend>
          <div className="flex flex-col gap-1.5">
            {SORT_OPTIONS.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value={opt.value}
                  checked={(currentParams.sort ?? 'relevance') === opt.value}
                  onChange={() => updateParam('sort', opt.value)}
                  className="accent-primary"
                />
                <span className="text-sm text-foreground">{opt.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Format */}
      <div>
        <Label htmlFor="filter-format" className="mb-2 block text-sm font-semibold">Format</Label>
        <select
          id="filter-format"
          value={currentParams.format ?? ''}
          onChange={(e) => updateParam('format', e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          {FORMAT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Genres */}
      {genres.length > 0 && (
        <div>
          <fieldset>
            <legend className="text-sm font-semibold mb-2">Genre</legend>
            <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto pr-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="genre"
                  value=""
                  checked={!currentParams.genre}
                  onChange={() => updateParam('genre', '')}
                  className="accent-primary"
                />
                <span className="text-sm">All Genres</span>
              </label>
              {genres.map((genre) => (
                <label key={genre.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="genre"
                    value={genre.slug}
                    checked={currentParams.genre === genre.slug}
                    onChange={() => updateParam('genre', genre.slug)}
                    className="accent-primary"
                  />
                  <span className="text-sm text-foreground flex-1 line-clamp-1">{genre.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{genre.book_count}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {/* Clear filters */}
      {hasFilters && (
        <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={clearAll}>
          Clear all filters
        </Button>
      )}

      {isPending && (
        <p className="text-xs text-muted-foreground text-center animate-pulse">Updating results…</p>
      )}
    </div>
  )
}
