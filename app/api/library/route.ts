import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { libraryStatusSchema } from '@/lib/validation/schemas'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = libraryStatusSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
    }

    const { bookId, status } = parsed.data

    // Verify book exists
    const { data: book } = await supabase
      .from('books')
      .select('id')
      .eq('id', bookId)
      .eq('status', 'published')
      .single()

    if (!book) {
      return NextResponse.json({ error: 'Book not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('user_library')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .upsert({ user_id: user.id, book_id: bookId, status } as any, { onConflict: 'user_id,book_id' })

    if (error) {
      return NextResponse.json({ error: 'Failed to update library.' }, { status: 500 })
    }

    return NextResponse.json({ success: true, status })
  } catch (err) {
    console.error('[POST /api/library]', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
    }

    const body = await req.json()
    const { bookId } = body

    if (!bookId || typeof bookId !== 'string') {
      return NextResponse.json({ error: 'Invalid book ID.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('user_library')
      .delete()
      .eq('user_id', user.id)
      .eq('book_id', bookId)

    if (error) {
      return NextResponse.json({ error: 'Failed to remove from library.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[DELETE /api/library]', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
