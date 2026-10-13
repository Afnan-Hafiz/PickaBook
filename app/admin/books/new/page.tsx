import { createClient } from '@/lib/supabase/server'
import { AdminBookForm } from '@/components/admin/book-form'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Add Book — Admin' }

export default async function NewBookPage() {
  const supabase = await createClient()
  const { data: genres } = await supabase.from('genres').select('*').eq('is_active', true).order('name')

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-serif text-2xl font-bold">Add New Book</h1>
      <AdminBookForm genres={genres ?? []} />
    </div>
  )
}
