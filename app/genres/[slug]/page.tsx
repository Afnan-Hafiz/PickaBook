import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getBooksByGenre } from '@/lib/services/books'
import { BookCard } from '@/components/books/book-card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import type { GenreRow } from '@/types/database'

interface GenrePageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string; sort?: string }>
}

export async function generateMetadata({ params }: GenrePageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: genre } = await supabase.from('genres').select('name, description').eq('slug', slug).single()
  if (!genre) return { title: 'Genre Not Found' }
  const g = genre as Pick<GenreRow, 'name' | 'description'>
  return { title: g.name, description: g.description ?? `Browse ${g.name} books` }
}

export default async function GenrePage({ params, searchParams }: GenrePageProps) {
  const { slug } = await params
  const { page, sort } = await searchParams

  const supabase = await createClient()
  const { data: rawGenre } = await supabase
    .from('genres')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single()

  if (!rawGenre) notFound()

  const genre = rawGenre as GenreRow

  const results = await getBooksByGenre(slug, {
    page: page ? parseInt(page) : 1,
    sort: (sort as 'relevance' | 'newest' | 'top_rated' | 'popular') ?? 'popular',
  })

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/genres" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" /> All genres
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">{genre.name}</h1>
        {genre.description && <p className="mt-2 text-muted-foreground">{genre.description}</p>}
        <p className="mt-1 text-sm text-muted-foreground">{results.total} book{results.total !== 1 ? 's' : ''}</p>
      </div>

      {results.data.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4" aria-hidden="true">📭</div>
          <p className="text-muted-foreground">No published books in this genre yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.data.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  )
}
