import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import type { BookRow } from '@/types/database'

export const metadata: Metadata = { title: 'Admin Dashboard' }

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [booksRes, genresRes, deliveriesRes, usersRes] = await Promise.all([
    supabase.from('books').select('status'),
    supabase.from('genres').select('id', { count: 'exact' }),
    supabase.from('delivery_records').select('status', { count: 'exact' }),
    supabase.from('profiles').select('id', { count: 'exact' }),
  ])

  const books = (booksRes.data ?? []) as Pick<BookRow, 'status'>[]
  const publishedCount = books.filter((b) => b.status === 'published').length
  const draftCount = books.filter((b) => b.status === 'draft').length

  const stats = [
    { label: 'Published Books', value: publishedCount, href: '/admin/books?status=published' },
    { label: 'Draft Books', value: draftCount, href: '/admin/books?status=draft' },
    { label: 'Genres', value: genresRes.count ?? 0, href: '/admin/genres' },
    { label: 'Total Users', value: usersRes.count ?? 0, href: '#' },
    { label: 'Deliveries', value: deliveriesRes.count ?? 0, href: '/admin/deliveries' },
  ]

  const { data: rawFailures } = await supabase
    .from('delivery_records')
    .select('id, delivery_method, status, failure_reason, created_at, books(title)')
    .eq('status', 'failed')
    .order('created_at', { ascending: false })
    .limit(5)

  const failures = (rawFailures ?? []) as Array<{
    id: string
    delivery_method: string
    status: string
    failure_reason: string | null
    created_at: string
    books: { title: string } | null
  }>

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-2xl font-bold text-foreground">Admin Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}
            className="rounded-xl border border-border/60 bg-card p-4 hover:border-primary/30 hover:shadow-sm transition-all">
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/books/new"
          className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
          + Add New Book
        </Link>
        <Link href="/admin/genres/new"
          className="rounded-lg border border-border bg-background text-foreground px-4 py-2 text-sm font-medium hover:bg-accent transition-colors">
          + Add Genre
        </Link>
      </div>

      {failures.length > 0 && (
        <div>
          <h2 className="font-semibold text-foreground mb-3">Recent Delivery Failures</h2>
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-muted/30">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-muted-foreground">Book</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-muted-foreground">Method</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-muted-foreground">Reason</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-muted-foreground">Time</th>
                </tr>
              </thead>
              <tbody>
                {failures.map((f) => (
                  <tr key={f.id} className="border-b border-border/30 last:border-0">
                    <td className="px-4 py-2 font-medium">{f.books?.title ?? '—'}</td>
                    <td className="px-4 py-2 capitalize">{f.delivery_method}</td>
                    <td className="px-4 py-2 text-muted-foreground truncate max-w-xs">{f.failure_reason ?? '—'}</td>
                    <td className="px-4 py-2 text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
