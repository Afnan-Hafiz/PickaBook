import { GenreForm } from '../genre-form'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'New Genre — Admin' }
export default function NewGenrePage() {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold">Add Genre</h1>
      <GenreForm />
    </div>
  )
}
