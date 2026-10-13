import Link from 'next/link'
import { Search, ArrowRight, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BookCard } from '@/components/books/book-card'
import { BookCardSkeleton } from '@/components/books/book-card'
import { getPopularBooks, getTopRatedBooks, getRecentBooks, getGenresWithCounts } from '@/lib/services/books'
import { Suspense } from 'react'
import { HeroSearch } from '@/components/search/hero-search'

export default async function HomePage() {
  const [popular, topRated, recent, genres] = await Promise.all([
    getPopularBooks(8),
    getTopRatedBooks(8),
    getRecentBooks(8),
    getGenresWithCounts(),
  ])

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-20 sm:py-28">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary mb-6">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Your cloud-based digital library</span>
          </div>

          <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl leading-tight">
            Your next great read
            <span className="block text-primary">lives here.</span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover thousands of books. Organize your reading list, rate what you&apos;ve read,
            and send books to your email or Kindle — all in one place.
          </p>

          {/* Hero search */}
          <div className="mt-10 max-w-xl mx-auto">
            <HeroSearch />
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/explore">
              <Button variant="outline" size="lg" className="gap-2">
                Browse All Books <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/genres">
              <Button variant="ghost" size="lg">Browse by Genre</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Books */}
      {popular.length > 0 && (
        <Section title="Popular Books" href="/explore?sort=popular" description="Most loved books in our library">
          <BookGrid books={popular} />
        </Section>
      )}

      {/* Top Rated */}
      {topRated.length > 0 && (
        <Section title="Top Rated" href="/explore?sort=top_rated" description="Highest rated by our readers" accent>
          <BookGrid books={topRated} />
        </Section>
      )}

      {/* Browse by Genre */}
      {genres.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeader title="Browse by Genre" href="/genres" description="Explore books by category" />
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {genres.slice(0, 12).map((genre) => (
                <Link
                  key={genre.id}
                  href={`/genres/${genre.slug}`}
                  className="group flex flex-col items-center justify-center rounded-xl border border-border/60 bg-card p-4 text-center transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
                >
                  <span className="text-2xl mb-2" aria-hidden="true">{getGenreEmoji(genre.name)}</span>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {genre.name}
                  </span>
                  <span className="text-xs text-muted-foreground mt-0.5">
                    {genre.book_count} book{genre.book_count !== 1 ? 's' : ''}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recent.length > 0 && (
        <Section title="Recently Added" href="/explore?sort=newest" description="Fresh additions to the library">
          <BookGrid books={recent} />
        </Section>
      )}

      {/* Empty state when no books */}
      {popular.length === 0 && topRated.length === 0 && recent.length === 0 && (
        <section className="py-24 text-center">
          <div className="container mx-auto max-w-md px-4">
            <div className="text-5xl mb-4" aria-hidden="true">📚</div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Library coming soon</h2>
            <p className="text-muted-foreground text-sm">
              No books have been added yet. Check back soon, or{' '}
              <Link href="/auth/sign-in" className="text-primary underline">sign in as admin</Link>{' '}
              to start adding books.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  description,
  href,
  accent = false,
  children,
}: {
  title: string
  description: string
  href: string
  accent?: boolean
  children: React.ReactNode
}) {
  return (
    <section className={accent ? 'py-16 bg-muted/20' : 'py-16'}>
      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader title={title} href={href} description={description} />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  )
}

function SectionHeader({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <Link
        href={href}
        className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline shrink-0"
      >
        View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

function BookGrid({ books }: { books: Parameters<typeof BookCard>[0]['book'][] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book as Parameters<typeof BookCard>[0]['book']} />
      ))}
    </div>
  )
}

const GENRE_EMOJIS: Record<string, string> = {
  fiction: '📖',
  fantasy: '🧙',
  'science fiction': '🚀',
  mystery: '🔍',
  thriller: '🔪',
  romance: '💕',
  horror: '👻',
  biography: '👤',
  history: '🏛️',
  science: '🔬',
  technology: '💻',
  'computer science': '🖥️',
  business: '💼',
  economics: '📈',
  'self-help': '🌱',
  philosophy: '🤔',
  education: '🎓',
  poetry: '🎭',
}

function getGenreEmoji(name: string): string {
  const lower = name.toLowerCase()
  for (const [key, emoji] of Object.entries(GENRE_EMOJIS)) {
    if (lower.includes(key)) return emoji
  }
  return '📚'
}
