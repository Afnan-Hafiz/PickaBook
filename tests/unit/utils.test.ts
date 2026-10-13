import { describe, it, expect } from 'vitest'
import { generateSlug, formatRating, formatFileSize, truncate, formatDate } from '@/lib/utils'
import {
  ratingSchema,
  searchSchema,
  emailDeliverySchema,
  bookCreateSchema,
} from '@/lib/validation/schemas'
import { isKindleCompatible } from '@/lib/delivery/kindle'

// ─── Utility functions ────────────────────────────────────────────────────────

describe('generateSlug', () => {
  it('converts to lowercase and replaces spaces with hyphens', () => {
    expect(generateSlug('The Great Gatsby')).toBe('the-great-gatsby')
  })
  it('removes special characters', () => {
    expect(generateSlug("Alice's Adventures in Wonderland!")).toBe('alices-adventures-in-wonderland')
  })
  it('collapses multiple hyphens', () => {
    expect(generateSlug('Hello   World')).toBe('hello-world')
  })
  it('truncates to 100 chars', () => {
    const long = 'a'.repeat(200)
    expect(generateSlug(long).length).toBeLessThanOrEqual(100)
  })
})

describe('formatRating', () => {
  it('formats to one decimal place', () => {
    expect(formatRating(4)).toBe('4.0')
    expect(formatRating(3.567)).toBe('3.6')
  })
})

describe('formatFileSize', () => {
  it('returns Unknown size for null', () => {
    expect(formatFileSize(null)).toBe('Unknown size')
  })
  it('returns bytes for small sizes', () => {
    expect(formatFileSize(500)).toBe('500 B')
  })
  it('returns KB for medium sizes', () => {
    expect(formatFileSize(2048)).toBe('2.0 KB')
  })
  it('returns MB for large sizes', () => {
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})

describe('truncate', () => {
  it('returns empty string for null/undefined', () => {
    expect(truncate(null, 50)).toBe('')
    expect(truncate(undefined, 50)).toBe('')
  })
  it('does not truncate short strings', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })
  it('truncates long strings with ellipsis', () => {
    const result = truncate('hello world this is a long text', 10)
    expect(result).toMatch(/…$/)
    expect(result.length).toBeLessThanOrEqual(11)
  })
})

// ─── Zod Schemas ─────────────────────────────────────────────────────────────

describe('ratingSchema', () => {
  it('accepts valid ratings 1–5', () => {
    for (const r of [1, 2, 3, 4, 5]) {
      expect(ratingSchema.safeParse({ bookId: '550e8400-e29b-41d4-a716-446655440000', rating: r }).success).toBe(true)
    }
  })
  it('rejects ratings outside 1–5', () => {
    expect(ratingSchema.safeParse({ bookId: '550e8400-e29b-41d4-a716-446655440000', rating: 0 }).success).toBe(false)
    expect(ratingSchema.safeParse({ bookId: '550e8400-e29b-41d4-a716-446655440000', rating: 6 }).success).toBe(false)
  })
  it('rejects non-integer ratings', () => {
    expect(ratingSchema.safeParse({ bookId: '550e8400-e29b-41d4-a716-446655440000', rating: 3.5 }).success).toBe(false)
  })
  it('rejects invalid UUID', () => {
    expect(ratingSchema.safeParse({ bookId: 'not-a-uuid', rating: 3 }).success).toBe(false)
  })
})

describe('searchSchema', () => {
  it('applies defaults for missing fields', () => {
    const result = searchSchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.page).toBe(1)
      expect(result.data.limit).toBe(20)
      expect(result.data.sort).toBe('relevance')
    }
  })
  it('rejects invalid sort values', () => {
    expect(searchSchema.safeParse({ sort: 'random' }).success).toBe(false)
  })
  it('rejects page > 9999 (via limit cap)', () => {
    expect(searchSchema.safeParse({ limit: 100 }).success).toBe(false)
  })
  it('truncates long queries gracefully (max 200)', () => {
    const longQ = 'a'.repeat(201)
    expect(searchSchema.safeParse({ q: longQ }).success).toBe(false)
  })
})

describe('emailDeliverySchema', () => {
  const valid = {
    bookId: '550e8400-e29b-41d4-a716-446655440000',
    fileId: '550e8400-e29b-41d4-a716-446655440001',
    email: 'user@example.com',
  }
  it('accepts valid input', () => {
    expect(emailDeliverySchema.safeParse(valid).success).toBe(true)
  })
  it('rejects invalid email', () => {
    expect(emailDeliverySchema.safeParse({ ...valid, email: 'notanemail' }).success).toBe(false)
  })
  it('rejects missing fields', () => {
    expect(emailDeliverySchema.safeParse({ email: 'user@example.com' }).success).toBe(false)
  })
})

describe('bookCreateSchema', () => {
  it('requires title and author', () => {
    expect(bookCreateSchema.safeParse({}).success).toBe(false)
    expect(bookCreateSchema.safeParse({ title: 'Test' }).success).toBe(false)
    expect(bookCreateSchema.safeParse({ author: 'Jane' }).success).toBe(false)
  })
  it('accepts minimal valid book', () => {
    expect(bookCreateSchema.safeParse({ title: 'My Book', author: 'Jane Doe' }).success).toBe(true)
  })
  it('rejects invalid ISBN formats', () => {
    expect(bookCreateSchema.safeParse({ title: 'T', author: 'A', isbn: '123' }).success).toBe(false)
  })
  it('accepts 13-digit ISBN', () => {
    expect(bookCreateSchema.safeParse({ title: 'T', author: 'A', isbn: '9780000000001' }).success).toBe(true)
  })
})

// ─── Kindle ───────────────────────────────────────────────────────────────────

describe('isKindleCompatible', () => {
  it('returns true for supported formats', () => {
    expect(isKindleCompatible('epub')).toBe(true)
    expect(isKindleCompatible('mobi')).toBe(true)
    expect(isKindleCompatible('azw3')).toBe(true)
    expect(isKindleCompatible('pdf')).toBe(true)
  })
  it('returns false for unsupported formats', () => {
    expect(isKindleCompatible('txt')).toBe(false)
    expect(isKindleCompatible('djvu')).toBe(false)
  })
})
