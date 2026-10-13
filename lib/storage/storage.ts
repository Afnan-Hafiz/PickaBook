import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

const BOOKS_BUCKET = process.env.SUPABASE_BOOKS_BUCKET ?? 'book-files'
const COVERS_BUCKET = process.env.SUPABASE_COVERS_BUCKET ?? 'book-covers'
const SIGNED_URL_EXPIRY = parseInt(process.env.SIGNED_URL_EXPIRY ?? '3600', 10)

/**
 * Generate a short-lived signed URL for a private book file.
 * Validates that the file exists and is available before signing.
 * SERVER-SIDE ONLY.
 */
export async function generateSignedDownloadUrl(
  storagePath: string
): Promise<{ url: string; expiresAt: Date } | { error: string }> {
  try {
    const admin = createAdminClient()
    const { data, error } = await admin.storage
      .from(BOOKS_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_EXPIRY)

    if (error || !data?.signedUrl) {
      console.error('[generateSignedDownloadUrl]', error?.message)
      return { error: 'Could not generate a download link. Please try again.' }
    }

    const expiresAt = new Date(Date.now() + SIGNED_URL_EXPIRY * 1000)
    return { url: data.signedUrl, expiresAt }
  } catch (err) {
    console.error('[generateSignedDownloadUrl] unexpected:', err)
    return { error: 'Storage service is temporarily unavailable.' }
  }
}

/**
 * Upload a book cover image to the public covers bucket.
 * Returns the storage path on success.
 * SERVER-SIDE ONLY.
 */
export async function uploadBookCover(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<{ path: string } | { error: string }> {
  try {
    const admin = createAdminClient()
    const safeName = `${Date.now()}-${crypto.randomUUID()}.${fileName.split('.').pop()}`
    const path = `covers/${safeName}`

    const { error } = await admin.storage
      .from(COVERS_BUCKET)
      .upload(path, fileBuffer, {
        contentType,
        upsert: false,
      })

    if (error) {
      console.error('[uploadBookCover]', error.message)
      return { error: 'Failed to upload cover image.' }
    }

    return { path }
  } catch (err) {
    console.error('[uploadBookCover] unexpected:', err)
    return { error: 'Storage service is temporarily unavailable.' }
  }
}

/**
 * Upload a book file to the private books bucket.
 * Returns the storage path on success.
 * SERVER-SIDE ONLY.
 */
export async function uploadBookFile(
  fileBuffer: Buffer,
  bookId: string,
  format: string,
  contentType: string
): Promise<{ path: string } | { error: string }> {
  try {
    const admin = createAdminClient()
    const safeName = `${bookId}/${Date.now()}-${crypto.randomUUID()}.${format}`

    const { error } = await admin.storage
      .from(BOOKS_BUCKET)
      .upload(safeName, fileBuffer, {
        contentType,
        upsert: false,
      })

    if (error) {
      console.error('[uploadBookFile]', error.message)
      return { error: 'Failed to upload book file.' }
    }

    return { path: safeName }
  } catch (err) {
    console.error('[uploadBookFile] unexpected:', err)
    return { error: 'Storage service is temporarily unavailable.' }
  }
}

/**
 * Get a public URL for a cover image (covers bucket is public).
 */
export function getCoverImageUrl(storagePath: string | null): string | null {
  if (!storagePath) return null
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!supabaseUrl) return null
  return `${supabaseUrl}/storage/v1/object/public/${COVERS_BUCKET}/${storagePath}`
}

/**
 * Delete a file from storage (admin only).
 */
export async function deleteStorageFile(
  bucket: 'book-files' | 'book-covers',
  path: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const admin = createAdminClient()
    const { error } = await admin.storage.from(bucket).remove([path])
    if (error) {
      return { success: false, error: error.message }
    }
    return { success: true }
  } catch {
    return { success: false, error: 'Failed to delete file.' }
  }
}
