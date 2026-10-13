import { createClient } from '@/lib/supabase/server'
import type {
  BookFull,
  BookWithGenres,
  BookSearchParams,
  PaginatedResult,
  GenreWithCount,
} from '@/types'
import type { BookRow, GenreRow, BookFileRow } from '@/types/database'

const DEFAULT_LIMIT = 20

/** Shape returned by Supabase when selecting books with nested joins */
type BookQueryRow = BookRow & {
  book_genres: Array<{ genres: GenreRow | null }>
  book_files: BookFileRow[]
}

function flattenBook(raw: BookQueryRow): BookWithGenres {
  return {
    ...raw,
    genres: raw.book_genres.map((bg) => bg.genres).filter(Boolean) as GenreRow[],
  }
}

export async function getBookBySlug(slug: string, userId?: string): Promise<BookFull | null> {
  const supabase = await createClient()

  const { data: rawBook, error } = await supabase
    .from('books')
    .select('*, book_genres(genres(*)), book_files(*)')
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error || !rawBook) return null

  const book = rawBook as unknown as BookQueryRow

  let user_rating: number | null = null
  let library_status: string | null = null

  if (userId) {
    const [ratingRes, libraryRes] = await Promise.all([
      supabase.from('ratings').select('rating').eq('book_id', book.id).eq('user_id', userId).maybeSingle(),
      supabase.from('user_library').select('status').eq('book_id', book.id).eq('user_id', userId).maybeSingle(),
    ])
    const rRaw = ratingRes.data as { rating: number } | null
    const lRaw = libraryRes.data as { status: string } | null
    user_rating = rRaw?.rating ?? null
    library_status = lRaw?.status ?? null
  }

  return {
    ...book,
    genres: book.book_genres.map((bg) => bg.genres).filter(Boolean) as GenreRow[],
    book_files: book.book_files as BookFull['book_files'],
    user_rating,
    library_status: library_status as BookFull['library_status'],
  }
}

export async function searchBooks(params: BookSearchParams, userId?: string): Promise<PaginatedResult<BookWithGenres>> {
  const supabase = await createClient()
  const limit = params.limit ?? DEFAULT_LIMIT
  const page = params.page ?? 1
  const offset = (page - 1) * limit

  let query = supabase
    .from('books')
    .select('*, book_genres(genres(*))', { count: 'exact' })
    .eq('status', 'published')

  if (params.q && params.q.trim()) {
    const q = params.q.trim()
    query = query.or(`title.ilike.%${q}%,author.ilike.%${q}%,isbn.eq.${q},publisher.ilike.%${q}%`)
  }

  if (params.genre) {
    const { data: rawGenre } = await supabase.from('genres').select('id').eq('slug', params.genre).single()
    const genre = rawGenre as { id: string } | null
    if (genre) {
      const { data: rawBookIds } = await supabase.from('book_genres').select('book_id').eq('genre_id', genre.id)
      const ids = ((rawBookIds ?? []) as Array<{ book_id: string }>).map((b) => b.book_id)
      if (ids.length === 0) return { data: [], total: 0, page, limit, totalPages: 0 }
      query = query.in('id', ids)
    }
  }

  if (params.language) query = query.ilike('language', params.language)

  if (params.format) {
    const { data: rawFileIds } = await supabase.from('book_files').select('book_id').eq('file_format', params.format).eq('is_available', true)
    const ids = ((rawFileIds ?? []) as Array<{ book_id: string }>).map((f) => f.book_id)
    if (ids.length === 0) return { data: [], total: 0, page, limit, totalPages: 0 }
    query = query.in('id', ids)
  }

  switch (params.sort) {
    case 'title': query = query.order('title', { ascending: true }); break
    case 'newest': query = query.order('created_at', { ascending: false }); break
    case 'top_rated':
      query = query.gte('rating_count', 1).order('average_rating', { ascending: false }).order('rating_count', { ascending: false })
      break
    case 'popular': query = query.order('rating_count', { ascending: false }); break
    default: query = query.order('created_at', { ascending: false })
  }

  const { data: rawData, count, error } = await query.range(offset, offset + limit - 1)
  if (error) { console.error('[searchBooks]', error.message); return { data: [], total: 0, page, limit, totalPages: 0 } }

  const books: BookWithGenres[] = ((rawData ?? []) as unknown as BookQueryRow[]).map(flattenBook)
  const total = count ?? 0
  return { data: books, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function getPopularBooks(limit = 8): Promise<BookWithGenres[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('books').select('*, book_genres(genres(*))').eq('status', 'published')
    .order('rating_count', { ascending: false }).limit(limit)
  if (error) return []
  return ((data ?? []) as unknown as BookQueryRow[]).map(flattenBook)
}

export async function getTopRatedBooks(limit = 8): Promise<BookWithGenres[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('books').select('*, book_genres(genres(*))').eq('status', 'published')
    .gte('rating_count', 1).order('average_rating', { ascending: false }).order('rating_count', { ascending: false }).limit(limit)
  if (error) return []
  return ((data ?? []) as unknown as BookQueryRow[]).map(flattenBook)
}

export async function getRecentBooks(limit = 8): Promise<BookWithGenres[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('books').select('*, book_genres(genres(*))').eq('status', 'published')
    .order('created_at', { ascending: false }).limit(limit)
  if (error) return []
  return ((data ?? []) as unknown as BookQueryRow[]).map(flattenBook)
}

export async function getGenresWithCounts(): Promise<GenreWithCount[]> {
  const supabase = await createClient()
  const { data: rawGenres, error } = await supabase.from('genres').select('*').eq('is_active', true).order('name')
  if (error || !rawGenres) return []
  const genres = rawGenres as GenreRow[]
  const counts = await Promise.all(
    genres.map(async (genre) => {
      const { count } = await supabase.from('book_genres').select('book_id', { count: 'exact', head: true }).eq('genre_id', genre.id)
      return { ...genre, book_count: count ?? 0 } as GenreWithCount
    })
  )
  return counts
}

export async function getBooksByGenre(genreSlug: string, params: BookSearchParams = {}): Promise<PaginatedResult<BookWithGenres>> {
  return searchBooks({ ...params, genre: genreSlug })
}
