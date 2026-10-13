import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { kindleDeliverySchema } from '@/lib/validation/schemas'
import { sendToKindle, isKindleCompatible } from '@/lib/delivery/kindle'
import { checkDeliveryRateLimit } from '@/lib/auth/helpers'
import type { FileFormat } from '@/types'
import type { BookFileRow, BookRow } from '@/types/database'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = kindleDeliverySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message ?? 'Invalid request.' }, { status: 400 })
    }

    const { bookId, fileId, kindleEmail } = parsed.data

    // Rate limit
    const { allowed } = await checkDeliveryRateLimit(user.id, 'kindle')
    if (!allowed) {
      return NextResponse.json({ error: 'Too many Kindle deliveries. Please wait before sending again.' }, { status: 429 })
    }

    // Verify file
    const { data: rawFile } = await supabase
      .from('book_files')
      .select('id, storage_path, rights, file_format, original_filename, file_size_bytes, books!inner(id, title, author, status)')
      .eq('id', fileId)
      .eq('book_id', bookId)
      .eq('is_available', true)
      .single()

    if (!rawFile) {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 })
    }

    const file = rawFile as Pick<BookFileRow, 'id' | 'storage_path' | 'rights' | 'file_format' | 'original_filename' | 'file_size_bytes'> & {
      books: Pick<BookRow, 'id' | 'title' | 'author' | 'status'> | null
    }

    const book = file.books
    if (book?.status !== 'published') {
      return NextResponse.json({ error: 'Book not available.' }, { status: 403 })
    }

    if (file.rights !== 'kindle_allowed' && file.rights !== 'all_allowed') {
      return NextResponse.json({ error: 'Kindle delivery is not permitted for this file.' }, { status: 403 })
    }

    if (!isKindleCompatible(file.file_format as FileFormat)) {
      return NextResponse.json({
        error: `${file.file_format.toUpperCase()} is not supported by Kindle. Try EPUB, MOBI, AZW3, or PDF.`
      }, { status: 422 })
    }

    // Download file from storage
    const { data: fileData, error: storageError } = await supabase.storage
      .from(process.env.SUPABASE_BOOKS_BUCKET ?? 'book-files')
      .download(file.storage_path)

    if (storageError || !fileData) {
      return NextResponse.json({ error: 'Could not retrieve file for Kindle delivery.' }, { status: 502 })
    }

    const buffer = Buffer.from(await fileData.arrayBuffer())

    const result = await sendToKindle({
      kindleEmail,
      bookTitle: book!.title,
      authorName: book!.author,
      fileBuffer: buffer,
      fileName: file.original_filename ?? `${book!.title}.${file.file_format}`,
      format: file.file_format as FileFormat,
      fileSizeBytes: file.file_size_bytes ?? buffer.length,
    })

    // Log delivery
    await supabase.from('delivery_records').insert({
      user_id: user.id,
      book_id: bookId,
      file_id: fileId,
      delivery_method: 'kindle',
      recipient_email: kindleEmail,
      status: result.success ? 'sent' : 'failed',
      failure_reason: result.success ? null : (result.error ?? null),
      provider_message_id: result.messageId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    if (!result.success) {
      if (result.setupRequired) {
        return NextResponse.json({
          error: 'Kindle delivery is not configured on this server. Please download the file and use Amazon\'s Send to Kindle app instead.',
          setupRequired: true,
        }, { status: 503 })
      }
      return NextResponse.json({ error: result.error ?? 'Kindle delivery failed.' }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      message: `Book submitted to your Kindle (${kindleEmail}). It should appear in your library within a few minutes.`,
    })
  } catch (err) {
    console.error('[POST /api/deliver/kindle] unexpected:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
