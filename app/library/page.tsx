import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/helpers'
import { getUserLibrary } from '@/lib/services/library'
import { BookCard } from '@/components/books/book-card'
import { READING_STATUS_LABELS } from '@/types'
import type { ReadingStatus, BookWithGenres } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'My Library' }

export default async function LibraryPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/sign-in?redirectTo=/library')

  const entries = await getUserLibrary(user.id)

  // Group by reading status
  type GroupedLibrary = Record<ReadingStatus, Array<{ id: string; status: ReadingStatus; book: BookWithGenres | null }>>
  const grouped: GroupedLibrary = { reading: [], want_to_read: [], finished: [] }

  for (const entry of entries) {
    const e = entry as any
    const status = e.status as ReadingStatus
    if (!grouped[status]) grouped[status] = []
    const rawBook = e.books
    if (!rawBook) continue
    const genres = rawBook.book_genres?.map((bg: any) => bg.genres).filter(Boolean) ?? []
    grouped[status].push({ id: e.id, status, book: { ...rawBook, genres } as BookWithGenres })
  }

  const statusOrder: ReadingStatus[] = ['reading', 'want_to_read', 'finished']

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">My Library</h1>
        <p className="mt-2 text-muted-foreground">{entries.length} book{entries.length !== 1 ? 's' : ''} in your collection</p>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-24">
          <div className="text-5xl mb-4" aria-hidden="true">📚</div>
          <h2 className="text-xl font-semibold text-foreground mb-2">Your library is empty</h2>
          <p className="text-muted-foreground text-sm">
            Start adding books by clicking &ldquo;Add to Library&rdquo; on any book page.
          </p>
          <a href="/explore" className="mt-4 inline-block text-primary underline text-sm">Browse books</a>
        </div>
      ) : (
        <div className="space-y-12">
          {statusOrder.map((status) => {
            const books = grouped[status]
            if (!books || books.length === 0) return null
            return (
              <section key={status} aria-labelledby={`section-${status}`}>
                <h2 id={`section-${status}`} className="font-serif text-xl font-semibold text-foreground mb-5 pb-2 border-b border-border/60">
                  {READING_STATUS_LABELS[status]}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">({books.length})</span>
                </h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                  {books.map((entry) => {
                    if (!entry.book) return null
                    return <BookCard key={entry.id} book={entry.book} />
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
