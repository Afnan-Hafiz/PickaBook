import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { emailDeliverySchema } from '@/lib/validation/schemas'
import { sendEmail, buildBookDeliveryEmail } from '@/lib/delivery/email'
import { generateSignedDownloadUrl } from '@/lib/storage/storage'
import { checkDeliveryRateLimit } from '@/lib/auth/helpers'
import { EMAIL_MAX_SIZE_BYTES } from '@/types'
import type { BookFileRow, BookRow } from '@/types/database'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = emailDeliverySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message ?? 'Invalid request.' }, { status: 400 })
    }

    const { bookId, fileId, email } = parsed.data

    // Rate limit check
    const { allowed } = await checkDeliveryRateLimit(user.id, 'email')
    if (!allowed) {
      return NextResponse.json({
        error: `You've sent too many books by email. Please wait before trying again.`
      }, { status: 429 })
    }

    // Verify file
    const { data: rawFile } = await supabase
      .from('book_files')
      .select('id, storage_path, rights, file_size_bytes, original_filename, file_format, books!inner(id, title, author, status)')
      .eq('id', fileId)
      .eq('book_id', bookId)
      .eq('is_available', true)
      .single()

    if (!rawFile) {
      return NextResponse.json({ error: 'File not found or not available.' }, { status: 404 })
    }

    const file = rawFile as Pick<BookFileRow, 'id' | 'storage_path' | 'rights' | 'file_size_bytes' | 'original_filename' | 'file_format'> & {
      books: Pick<BookRow, 'id' | 'title' | 'author' | 'status'> | null
    }

    const book = file.books
    if (book?.status !== 'published') {
      return NextResponse.json({ error: 'This book is not available.' }, { status: 403 })
    }

    if (file.rights !== 'email_allowed' && file.rights !== 'all_allowed') {
      return NextResponse.json({ error: 'Email delivery is not permitted for this file.' }, { status: 403 })
    }

    const useLinkInstead = file.file_size_bytes && file.file_size_bytes > EMAIL_MAX_SIZE_BYTES

    let downloadUrl: string | undefined
    if (useLinkInstead) {
      const urlResult = await generateSignedDownloadUrl(file.storage_path)
      if ('error' in urlResult) {
        return NextResponse.json({ error: 'Could not prepare book for delivery.' }, { status: 502 })
      }
      downloadUrl = urlResult.url
    }

    const emailContent = buildBookDeliveryEmail({
      bookTitle: book!.title,
      authorName: book!.author,
      downloadUrl,
    })

    let emailResult
    if (!useLinkInstead && file.storage_path) {
      const { data: fileData } = await supabase.storage
        .from(process.env.SUPABASE_BOOKS_BUCKET ?? 'book-files')
        .download(file.storage_path)

      if (fileData) {
        const buffer = Buffer.from(await fileData.arrayBuffer())
        emailResult = await sendEmail({
          to: email,
          ...emailContent,
          attachments: [{
            filename: file.original_filename ?? `${book!.title}.${file.file_format}`,
            content: buffer,
            contentType: getMimeType(file.file_format),
          }],
        })
      } else {
        emailResult = await sendEmail({ to: email, ...emailContent })
      }
    } else {
      emailResult = await sendEmail({ to: email, ...emailContent })
    }

    // Log delivery
    await supabase.from('delivery_records').insert({
      user_id: user.id,
      book_id: bookId,
      file_id: fileId,
      delivery_method: 'email',
      recipient_email: email,
      status: emailResult.success ? 'sent' : 'failed',
      failure_reason: emailResult.success ? null : (emailResult.error ?? null),
      provider_message_id: emailResult.messageId ?? null,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    if (!emailResult.success) {
      return NextResponse.json({ error: emailResult.error ?? 'Email delivery failed.' }, { status: 502 })
    }

    return NextResponse.json({
      success: true,
      message: `Book sent to ${email}. Check your inbox (and spam folder) in a few minutes.`,
    })
  } catch (err) {
    console.error('[POST /api/deliver/email] unexpected:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

function getMimeType(format: string): string {
  const map: Record<string, string> = {
    pdf: 'application/pdf',
    epub: 'application/epub+zip',
    mobi: 'application/x-mobipocket-ebook',
    azw3: 'application/vnd.amazon.mobi8-ebook',
    txt: 'text/plain',
  }
  return map[format] ?? 'application/octet-stream'
}
