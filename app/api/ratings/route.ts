import { NextRequest, NextResponse } from 'next/server'
import { ratingSchema } from '@/lib/validation/schemas'
import { createClient } from '@/lib/supabase/server'
import type { BookRow } from '@/types/database'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'You must be signed in to rate books.' }, { status: 401 })
    }

    const body = await req.json()
    const parsed = ratingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid rating. Must be 1–5 stars.' }, { status: 400 })
    }

    const { bookId, rating } = parsed.data

    // Verify book exists and is published
    const { data: rawBook } = await supabase
      .from('books')
      .select('id, average_rating, rating_count')
      .eq('id', bookId)
      .eq('status', 'published')
      .single()

    if (!rawBook) {
      return NextResponse.json({ error: 'Book not found.' }, { status: 404 })
    }

    const book = rawBook as Pick<BookRow, 'id' | 'average_rating' | 'rating_count'>

    // Upsert rating
    const { error } = await supabase
      .from('ratings')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .upsert({ book_id: bookId, user_id: user.id, rating } as any, { onConflict: 'book_id,user_id' })

    if (error) {
      console.error('[POST /api/ratings]', error.message)
      return NextResponse.json({ error: 'Failed to save rating.' }, { status: 500 })
    }

    // Fetch updated stats (DB trigger recalculates)
    const { data: rawUpdated } = await supabase
      .from('books')
      .select('average_rating, rating_count')
      .eq('id', bookId)
      .single()

    const updated = rawUpdated as Pick<BookRow, 'average_rating' | 'rating_count'> | null

    return NextResponse.json({
      success: true,
      averageRating: updated?.average_rating ?? 0,
      ratingCount: updated?.rating_count ?? 0,
    })
  } catch (err) {
    console.error('[POST /api/ratings] unexpected:', err)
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
      .from('ratings')
      .delete()
      .eq('book_id', bookId)
      .eq('user_id', user.id)

    if (error) {
      return NextResponse.json({ error: 'Failed to remove rating.' }, { status: 500 })
    }

    const { data: rawUpdated } = await supabase
      .from('books')
      .select('average_rating, rating_count')
      .eq('id', bookId)
      .single()

    const updated = rawUpdated as Pick<BookRow, 'average_rating' | 'rating_count'> | null

    return NextResponse.json({
      success: true,
      averageRating: updated?.average_rating ?? 0,
      ratingCount: updated?.rating_count ?? 0,
    })
  } catch (err) {
    console.error('[DELETE /api/ratings] unexpected:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
