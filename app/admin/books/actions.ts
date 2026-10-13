'use server'

import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/helpers'
import { createAdminClient } from '@/lib/supabase/admin'
import { bookCreateSchema, bookUpdateSchema } from '@/lib/validation/schemas'
import { generateSlug } from '@/lib/utils'
import { uploadBookCover, uploadBookFile, deleteStorageFile } from '@/lib/storage/storage'
import { ALLOWED_COVER_TYPES, MAX_COVER_SIZE_BYTES, MAX_BOOK_FILE_SIZE_BYTES } from '@/lib/validation/schemas'

export type ActionResult = { success: true; bookId: string } | { success: false; error: string }

export async function createBook(formData: FormData): Promise<ActionResult> {
  try { await requireAdmin() } catch { return { success: false, error: 'Unauthorized.' } }

  const raw = {
    title: formData.get('title') as string,
    description: (formData.get('description') as string) || undefined,
    short_summary: (formData.get('short_summary') as string) || undefined,
    author: formData.get('author') as string,
    publisher: (formData.get('publisher') as string) || undefined,
    isbn: (formData.get('isbn') as string) || undefined,
    publication_date: (formData.get('publication_date') as string) || undefined,
    language: (formData.get('language') as string) || 'English',
    status: (formData.get('status') as string) || 'draft',
    genre_ids: formData.getAll('genre_ids') as string[],
  }

  const parsed = bookCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors.map(e => e.message).join(', ') }
  }

  const { genre_ids, ...bookData } = parsed.data
  const slug = generateSlug(bookData.title)
  const admin = createAdminClient()

  // Handle cover upload
  let cover_image_path: string | null = null
  const coverFile = formData.get('cover_image') as File | null
  if (coverFile && coverFile.size > 0) {
    if (!ALLOWED_COVER_TYPES.includes(coverFile.type)) {
      return { success: false, error: 'Invalid cover image type. Use JPG, PNG, or WebP.' }
    }
    if (coverFile.size > MAX_COVER_SIZE_BYTES) {
      return { success: false, error: 'Cover image too large. Max 5MB.' }
    }
    const buffer = Buffer.from(await coverFile.arrayBuffer())
    const result = await uploadBookCover(buffer, coverFile.name, coverFile.type)
    if ('error' in result) return { success: false, error: result.error }
    cover_image_path = result.path
  }

  // Check for duplicate slug
  const { data: existing } = await admin.from('books').select('id').eq('slug', slug).single()
  const finalSlug = existing ? `${slug}-${Date.now()}` : slug

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: book, error: bookError } = await (admin.from('books') as any)
    .insert({
      ...bookData,
      slug: finalSlug,
      cover_image_path,
      authors: [bookData.author],
    })
    .select('id')
    .single()

  if (bookError || !book) {
    if (cover_image_path) await deleteStorageFile('book-covers', cover_image_path)
    return { success: false, error: bookError?.message ?? 'Failed to create book.' }
  }

  const bookId = (book as { id: string }).id

  // Attach genres
  if (genre_ids.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (admin.from('book_genres') as any).insert(
      genre_ids.map((gid) => ({ book_id: bookId, genre_id: gid }))
    )
  }

  redirect(`/admin/books/${bookId}/edit`)
}

export async function updateBook(bookId: string, formData: FormData): Promise<ActionResult> {
  try { await requireAdmin() } catch { return { success: false, error: 'Unauthorized.' } }

  const raw = {
    title: (formData.get('title') as string) || undefined,
    description: (formData.get('description') as string) || undefined,
    short_summary: (formData.get('short_summary') as string) || undefined,
    author: (formData.get('author') as string) || undefined,
    publisher: (formData.get('publisher') as string) || undefined,
    isbn: (formData.get('isbn') as string) || undefined,
    publication_date: (formData.get('publication_date') as string) || undefined,
    language: (formData.get('language') as string) || undefined,
    status: (formData.get('status') as string) || undefined,
    genre_ids: formData.getAll('genre_ids') as string[],
  }

  const parsed = bookUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors.map(e => e.message).join(', ') }
  }

  const { genre_ids, ...bookData } = parsed.data
  const admin = createAdminClient()

  // Handle cover upload if new file provided
  let cover_image_path: string | undefined = undefined
  const coverFile = formData.get('cover_image') as File | null
  if (coverFile && coverFile.size > 0) {
    if (!ALLOWED_COVER_TYPES.includes(coverFile.type)) {
      return { success: false, error: 'Invalid cover image type.' }
    }
    if (coverFile.size > MAX_COVER_SIZE_BYTES) {
      return { success: false, error: 'Cover image too large. Max 5MB.' }
    }
    const buffer = Buffer.from(await coverFile.arrayBuffer())
    const result = await uploadBookCover(buffer, coverFile.name, coverFile.type)
    if ('error' in result) return { success: false, error: result.error }
    cover_image_path = result.path
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: updateError } = await (admin.from('books') as any)
    .update({ ...bookData, ...(cover_image_path ? { cover_image_path } : {}) })
    .eq('id', bookId)

  if (updateError) {
    return { success: false, error: updateError.message }
  }

  if (genre_ids !== undefined) {
    await admin.from('book_genres').delete().eq('book_id', bookId)
    if (genre_ids.length > 0) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (admin.from('book_genres') as any).insert(
        genre_ids.map((gid) => ({ book_id: bookId, genre_id: gid }))
      )
    }
  }

  return { success: true, bookId }
}

export async function uploadBookFileAction(bookId: string, formData: FormData): Promise<{ success: boolean; error?: string }> {
  try { await requireAdmin() } catch { return { success: false, error: 'Unauthorized.' } }

  const file = formData.get('book_file') as File | null
  const rights = (formData.get('rights') as string) || 'download_only'

  if (!file || file.size === 0) return { success: false, error: 'No file provided.' }
  if (file.size > MAX_BOOK_FILE_SIZE_BYTES) return { success: false, error: 'File too large. Max 100MB.' }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  const validFormats = ['pdf', 'epub', 'mobi', 'azw3', 'txt', 'djvu']
  if (!validFormats.includes(ext)) {
    return { success: false, error: `Unsupported format: ${ext}. Allowed: ${validFormats.join(', ')}` }
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const result = await uploadBookFile(buffer, bookId, ext, file.type || 'application/octet-stream')
  if ('error' in result) return { success: false, error: result.error }

  const admin = createAdminClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin.from('book_files') as any).insert({
    book_id: bookId,
    storage_path: result.path,
    file_format: ext,
    file_size_bytes: file.size,
    original_filename: file.name,
    rights,
    is_available: true,
  })

  if (error) {
    await deleteStorageFile('book-files', result.path)
    return { success: false, error: error.message }
  }

  return { success: true }
}
