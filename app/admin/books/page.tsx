import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import type { Metadata } from 'next'
import type { BookRow } from '@/types/database'

export const metadata: Metadata = { title: 'Manage Books — Admin' }

interface AdminBooksPageProps {
  searchParams: Promise<{ status?: string; page?: string }>
}

export default async function AdminBooksPage({ searchParams }: AdminBooksPageProps) {
  const { status, page } = await searchParams
  const supabase = await createClient()
  const limit = 20
  const currentPage = page ? parseInt(page) : 1
  const offset = (currentPage - 1) * limit

  let query = supabase
    .from('books')
    .select('id, title, slug, author, status, rating_count, average_rating', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (status && ['draft', 'published', 'archived'].includes(status)) {
    query = query.eq('status', status as 'draft' | 'published' | 'archived')
  }

  const { data: rawBooks, count } = await query
  const books = (rawBooks ?? []) as Pick<BookRow, 'id' | 'title' | 'slug' | 'author' | 'status' | 'rating_count' | 'average_rating'>[]
  const totalPages = Math.ceil((count ?? 0) / limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Books</h1>
        <Link href="/admin/books/new"
          className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
          + Add Book
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'published', 'draft', 'archived'].map((s) => (
          <a key={s} href={s === 'all' ? '/admin/books' : `/admin/books?status=${s}`}
            className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition-colors ${
              (s === 'all' && !status) || status === s
                ? 'bg-primary/10 border-primary/30 text-primary'
                : 'border-border hover:bg-accent'
            }`}>
            {s}
          </a>
        ))}
      </div>

      <div className="rounded-xl border border-border/60 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 border-b border-border/60">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Title</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden sm:table-cell">Author</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden md:table-cell">Rating</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3"><div className="font-medium text-foreground line-clamp-1">{book.title}</div></td>
                <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{book.author}</td>
                <td className="px-4 py-3">
                  <Badge variant={book.status === 'published' ? 'default' : book.status === 'archived' ? 'destructive' : 'secondary'}>
                    {book.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                  {book.rating_count > 0 ? `${Number(book.average_rating).toFixed(1)} (${book.rating_count})` : '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link href={`/admin/books/${book.id}/edit`} className="text-xs text-primary hover:underline">Edit</Link>
                    <Link href={`/books/${book.slug}`} className="text-xs text-muted-foreground hover:underline">View</Link>
                  </div>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">No books found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          {currentPage > 1 && (
            <a href={`/admin/books?${status ? `status=${status}&` : ''}page=${currentPage - 1}`}
              className="rounded border border-border px-3 py-1.5 text-sm hover:bg-accent">Previous</a>
          )}
          <span className="px-3 py-1.5 text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
          {currentPage < totalPages && (
            <a href={`/admin/books?${status ? `status=${status}&` : ''}page=${currentPage + 1}`}
              className="rounded border border-border px-3 py-1.5 text-sm hover:bg-accent">Next</a>
          )}
        </div>
      )}
    </div>
  )
}
