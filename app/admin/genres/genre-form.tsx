'use client'

import { useTransition, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createGenre, updateGenre } from './actions'
import { Loader2 } from 'lucide-react'
import type { Genre } from '@/types'

interface GenreFormProps {
  genre?: Genre
}

export function GenreForm({ genre }: GenreFormProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const isEdit = !!genre

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = isEdit && genre
        ? await updateGenre(genre.id, formData)
        : await createGenre(formData)
      if (result && !result.success) {
        setError(result.error)
      } else if (result?.success) {
        router.push('/admin/genres')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border/60 bg-card p-6 max-w-lg">
      <h2 className="font-semibold">{isEdit ? 'Edit Genre' : 'New Genre'}</h2>

      <div>
        <Label htmlFor="name">Name *</Label>
        <Input id="name" name="name" required defaultValue={genre?.name} className="mt-1.5" />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" defaultValue={genre?.description ?? ''} rows={3} className="mt-1.5" />
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="is_active"
          name="is_active"
          value="true"
          defaultChecked={genre?.is_active ?? true}
          className="accent-primary"
        />
        <Label htmlFor="is_active">Active (visible to users)</Label>
      </div>

      {error && <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create genre'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  )
}
