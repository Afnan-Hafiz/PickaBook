import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { GenreForm } from '../../genre-form'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Edit Genre — Admin' }

interface EditGenrePageProps { params: Promise<{ id: string }> }

export default async function EditGenrePage({ params }: EditGenrePageProps) {
  const { id } = await params
  const admin = createAdminClient()
  const { data: genre } = await admin.from('genres').select('*').eq('id', id).single()
  if (!genre) notFound()
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold">Edit Genre</h1>
      <GenreForm genre={genre} />
    </div>
  )
}
