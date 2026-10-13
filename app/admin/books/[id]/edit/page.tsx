import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { AdminBookForm } from '@/components/admin/book-form'
import type { Metadata } from 'next'
import type { BookRow, GenreRow, BookFileRow } from '@/types/database'

interface EditBookPageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = { title: 'Edit Book — Admin' }

export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params
  const admin = createAdminClient()
  const supabase = await createClient()

  const [rawBookRes, genresRes] = await Promise.all([
    admin.from('books').select('*, book_genres(genres(*)), book_files(*)').eq('id', id).single(),
    supabase.from('genres').select('*').eq('is_active', true).order('name'),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookResult = rawBookRes as any
  if (!bookResult.data) notFound()

  const rawBook = bookResult.data as (BookRow & {
    book_genres: Array<{ genres: GenreRow | null }>
    book_files: BookFileRow[]
  })

  const genres = rawBook.book_genres.map((bg) => bg.genres).filter(Boolean) as GenreRow[]
  const files = rawBook.book_files as BookFileRow[]
  const genreList = (genresRes.data ?? []) as unknown as GenreRow[]

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <h1 className="font-serif text-2xl font-bold">Edit Book</h1>
        <a href={`/books/${rawBook.slug}`} target="_blank" className="text-sm text-primary hover:underline">View →</a>
      </div>
      <AdminBookForm
        genres={genreList}
        book={{ ...rawBook, genres, book_files: files }}
      />
    </div>
  )
}
