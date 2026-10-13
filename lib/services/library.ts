import { createClient } from '@/lib/supabase/server'
import type { UserLibraryEntry, ReadingStatus } from '@/types'

export async function getUserLibrary(userId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('user_library')
    .select('*, books(*, book_genres(genres(*)))')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) { console.error('[getUserLibrary]', error.message); return [] }
  return (data ?? []) as unknown as Array<Record<string, unknown>>
}

export async function addToLibrary(
  userId: string, bookId: string, status: ReadingStatus = 'want_to_read'
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('user_library') as any).upsert({ user_id: userId, book_id: bookId, status }, { onConflict: 'user_id,book_id' })
  if (error) { console.error('[addToLibrary]', error.message); return { success: false, error: 'Failed to add book to library.' } }
  return { success: true }
}

export async function updateLibraryStatus(
  userId: string, bookId: string, status: ReadingStatus
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('user_library') as any).update({ status }).eq('user_id', userId).eq('book_id', bookId)
  if (error) return { success: false, error: 'Failed to update reading status.' }
  return { success: true }
}

export async function removeFromLibrary(userId: string, bookId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('user_library').delete().eq('user_id', userId).eq('book_id', bookId)
  if (error) return { success: false, error: 'Failed to remove book from library.' }
  return { success: true }
}

export async function getLibraryEntry(userId: string, bookId: string): Promise<UserLibraryEntry | null> {
  const supabase = await createClient()
  const { data } = await supabase.from('user_library').select('*').eq('user_id', userId).eq('book_id', bookId).maybeSingle()
  return (data ?? null) as unknown as UserLibraryEntry | null
}
