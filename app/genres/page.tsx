import { getGenresWithCounts } from '@/lib/services/books'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Browse Genres',
  description: 'Browse books by genre — fiction, fantasy, science, biography, and more.',
}

const GENRE_EMOJIS: Record<string, string> = {
  fiction: '📖', fantasy: '🧙', 'science fiction': '🚀', mystery: '🔍', thriller: '🔪',
  romance: '💕', horror: '👻', biography: '👤', memoir: '👤', history: '🏛️',
  science: '🔬', technology: '💻', 'computer science': '🖥️', business: '💼',
  economics: '📈', 'self-help': '🌱', philosophy: '🤔', education: '🎓', poetry: '🎭', other: '📚',
}

function getEmoji(name: string) {
  const lower = name.toLowerCase()
  for (const [k, v] of Object.entries(GENRE_EMOJIS)) {
    if (lower.includes(k)) return v
  }
  return '📚'
}

export default async function GenresPage() {
  const genres = await getGenresWithCounts()

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-bold text-foreground">Browse by Genre</h1>
        <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
          Explore our library organized by category. Find your next great read in any genre.
        </p>
      </div>

      {genres.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <div className="text-5xl mb-4" aria-hidden="true">📚</div>
          <p>No genres have been set up yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {genres.map((genre) => (
            <Link
              key={genre.id}
              href={`/genres/${genre.slug}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-border/60 bg-card p-6 text-center transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <span className="text-4xl mb-3" aria-hidden="true">{getEmoji(genre.name)}</span>
              <span className="font-medium text-foreground group-hover:text-primary transition-colors text-sm leading-tight">{genre.name}</span>
              <span className="text-xs text-muted-foreground mt-1.5">
                {genre.book_count} {genre.book_count === 1 ? 'book' : 'books'}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
