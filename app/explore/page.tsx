import { Suspense } from 'react'
import { searchBooks, getGenresWithCounts } from '@/lib/services/books'
import { searchSchema } from '@/lib/validation/schemas'
import { BookCard, BookCardSkeleton } from '@/components/books/book-card'
import { SearchFilters } from '@/components/search/search-filters'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Explore Books',
  description: 'Browse and search thousands of digital books by title, author, genre, and more.',
}

interface ExplorePageProps {
  searchParams: Promise<{ q?: string; genre?: string; language?: string; format?: string; sort?: string; page?: string }>
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const rawParams = await searchParams
  const parsed = searchSchema.safeParse(rawParams)
  const params = parsed.success ? parsed.data : { q: '', sort: 'relevance' as const, page: 1, limit: 20 }

  const [results, genres] = await Promise.all([
    searchBooks(params),
    getGenresWithCounts(),
  ])

  const hasQuery = !!(params.q && params.q.trim())

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">Explore Books</h1>
        <p className="mt-2 text-muted-foreground">
          {results.total > 0
            ? `${results.total.toLocaleString()} book${results.total !== 1 ? 's' : ''} found${hasQuery ? ` for "${params.q}"` : ''}`
            : hasQuery
            ? `No books found for "${params.q}"`
            : 'Browse our entire library'}
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar filters */}
        <aside className="lg:w-64 shrink-0" aria-label="Search filters">
          <SearchFilters genres={genres} currentParams={params} />
        </aside>

        {/* Results */}
        <div className="flex-1 min-w-0">
          {results.data.length === 0 ? (
            <EmptySearchState query={params.q} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
                {results.data.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>

              {/* Pagination */}
              {results.totalPages > 1 && (
                <Pagination
                  currentPage={results.page}
                  totalPages={results.totalPages}
                  params={rawParams}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function EmptySearchState({ query }: { query?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-5xl mb-4" aria-hidden="true">🔍</div>
      <h2 className="text-xl font-semibold text-foreground mb-2">
        {query ? 'No books found' : 'No books available yet'}
      </h2>
      <p className="text-muted-foreground text-sm max-w-sm">
        {query
          ? `We couldn't find any books matching "${query}". Try a different search term or remove some filters.`
          : 'Books are coming soon. Check back later!'}
      </p>
    </div>
  )
}

function Pagination({
  currentPage,
  totalPages,
  params,
}: {
  currentPage: number
  totalPages: number
  params: Record<string, string | undefined>
}) {
  function buildPageUrl(page: number) {
    const p = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) {
      if (v) p.set(k, v)
    }
    p.set('page', String(page))
    return `/explore?${p.toString()}`
  }

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      {currentPage > 1 && (
        <a href={buildPageUrl(currentPage - 1)} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent transition-colors">
          Previous
        </a>
      )}
      <span className="text-sm text-muted-foreground px-4">
        Page {currentPage} of {totalPages}
      </span>
      {currentPage < totalPages && (
        <a href={buildPageUrl(currentPage + 1)} className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-accent transition-colors">
          Next
        </a>
      )}
    </nav>
  )
}
