import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { downloadSchema } from '@/lib/validation/schemas'
import { generateSignedDownloadUrl } from '@/lib/storage/storage'
import type { BookFileRow, BookRow } from '@/types/database'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in to download books.' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = downloadSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    }

    const { bookId, fileId } = parsed.data

    // Verify the file exists and belongs to a published book
    const { data: rawFile } = await supabase
      .from('book_files')
      .select('id, storage_path, file_format, books!inner(id, title, status)')
      .eq('id', fileId)
      .eq('book_id', bookId)
      .eq('is_available', true)
      .single()

    if (!rawFile) {
      return NextResponse.json({ error: 'File not found or not available.' }, { status: 404 })
    }

    const file = rawFile as Pick<BookFileRow, 'id' | 'storage_path' | 'file_format'> & {
      books: Pick<BookRow, 'id' | 'title' | 'status'> | null
    }

    if (file.books?.status !== 'published') {
      return NextResponse.json({ error: 'This book is not available for download.' }, { status: 403 })
    }

    // Generate signed URL
    const result = await generateSignedDownloadUrl(file.storage_path)

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 502 })
    }

    // Log the download record (non-blocking)
    supabase.from('delivery_records').insert({
      user_id: user.id,
      book_id: bookId,
      file_id: fileId,
      delivery_method: 'download',
      status: 'sent',
      recipient_email: null,
      failure_reason: null,
      provider_message_id: null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any).then(({ error: logErr }) => {
      if (logErr) console.error('[download] log error:', logErr.message)
    })

    return NextResponse.json({ url: result.url, expiresAt: result.expiresAt })
  } catch (err) {
    console.error('[POST /api/download] unexpected:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
