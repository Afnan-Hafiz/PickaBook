'use server'

import { requireAdmin } from '@/lib/auth/helpers'
import { createAdminClient } from '@/lib/supabase/admin'
import { genreCreateSchema } from '@/lib/validation/schemas'
import { generateSlug } from '@/lib/utils'
import { redirect } from 'next/navigation'

export async function createGenre(formData: FormData) {
  try { await requireAdmin() } catch { return { success: false as const, error: 'Unauthorized.' } }

  const parsed = genreCreateSchema.safeParse({
    name: formData.get('name'),
    description: (formData.get('description') as string) || undefined,
    is_active: formData.get('is_active') === 'true',
  })

  if (!parsed.success) {
    return { success: false as const, error: parsed.error.errors[0]?.message ?? 'Invalid input.' }
  }

  const admin = createAdminClient()
  const slug = generateSlug(parsed.data.name)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin.from('genres') as any).insert({
    name: parsed.data.name,
    slug,
    description: parsed.data.description ?? null,
    is_active: parsed.data.is_active,
  })

  if (error) return { success: false as const, error: error.message }
  redirect('/admin/genres')
}

export async function updateGenre(id: string, formData: FormData) {
  try { await requireAdmin() } catch { return { success: false as const, error: 'Unauthorized.' } }

  const admin = createAdminClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin.from('genres') as any)
    .update({
      name: formData.get('name') as string,
      description: (formData.get('description') as string) || null,
      is_active: formData.get('is_active') === 'true',
    })
    .eq('id', id)

  if (error) return { success: false as const, error: error.message }
  return { success: true as const }
}
