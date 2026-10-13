import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import type { Metadata } from 'next'
import type { GenreRow } from '@/types/database'

export const metadata: Metadata = { title: 'Manage Genres — Admin' }

export default async function AdminGenresPage() {
  const supabase = await createClient()
  const { data: rawGenres } = await supabase
    .from('genres')
    .select('id, name, slug, is_active')
    .order('name')

  const genres = (rawGenres ?? []) as Pick<GenreRow, 'id' | 'name' | 'slug' | 'is_active'>[]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Genres</h1>
        <Link href="/admin/genres/new"
          className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors">
          + Add Genre
        </Link>
      </div>

      <div className="rounded-xl border border-border/60 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 border-b border-border/60">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {genres.map((g) => (
              <tr key={g.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{g.name}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{g.slug}</td>
                <td className="px-4 py-3">
                  <Badge variant={g.is_active ? 'default' : 'secondary'}>
                    {g.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/genres/${g.id}/edit`} className="text-xs text-primary hover:underline">Edit</Link>
                </td>
              </tr>
            ))}
            {genres.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  No genres yet. <Link href="/admin/genres/new" className="text-primary underline">Add one</Link>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
