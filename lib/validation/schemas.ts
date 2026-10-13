import { z } from 'zod'

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be under 72 characters'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must be under 50 characters')
    .optional(),
})

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be under 72 characters'),
    confirmPassword: z.string(),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

// ─── Profile ──────────────────────────────────────────────────────────────────
export const profileUpdateSchema = z.object({
  display_name: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50)
    .optional()
    .or(z.literal('')),
  preferred_email: z.string().email('Invalid email').optional().or(z.literal('')),
  kindle_email: z
    .string()
    .email('Invalid Kindle email')
    .optional()
    .or(z.literal('')),
})

// ─── Ratings ──────────────────────────────────────────────────────────────────
export const ratingSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  rating: z.number().int().min(1).max(5),
})

// ─── Search ───────────────────────────────────────────────────────────────────
export const searchSchema = z.object({
  q: z.string().max(200).optional().default(''),
  genre: z.string().optional(),
  language: z.string().optional(),
  format: z.enum(['pdf', 'epub', 'mobi', 'azw3', 'txt', 'djvu']).optional(),
  sort: z
    .enum(['relevance', 'title', 'newest', 'top_rated', 'popular'])
    .optional()
    .default('relevance'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})

// ─── Library ──────────────────────────────────────────────────────────────────
export const libraryStatusSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  status: z.enum(['want_to_read', 'reading', 'finished']),
})

// ─── Delivery ─────────────────────────────────────────────────────────────────
export const emailDeliverySchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  fileId: z.string().uuid('Invalid file ID'),
  email: z.string().email('Please enter a valid email address'),
})

export const kindleDeliverySchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  fileId: z.string().uuid('Invalid file ID'),
  kindleEmail: z.string().email('Please enter a valid Kindle email address'),
})

export const downloadSchema = z.object({
  bookId: z.string().uuid('Invalid book ID'),
  fileId: z.string().uuid('Invalid file ID'),
})

// ─── Admin: Book management ───────────────────────────────────────────────────
export const bookCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().max(5000).optional(),
  short_summary: z.string().max(500).optional(),
  author: z.string().min(1, 'Author is required').max(255),
  authors: z.array(z.string().max(255)).optional().default([]),
  publisher: z.string().max(255).optional(),
  isbn: z
    .string()
    .regex(/^(?:\d{10}|\d{13}|)$/, 'ISBN must be 10 or 13 digits')
    .optional()
    .or(z.literal('')),
  publication_date: z.string().date().optional().or(z.literal('')),
  language: z.string().min(1).max(50).default('English'),
  genre_ids: z.array(z.string().uuid()).optional().default([]),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
})

export const bookUpdateSchema = bookCreateSchema.partial()

export const genreCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  description: z.string().max(500).optional(),
  is_active: z.boolean().default(true),
})

// ─── File upload ──────────────────────────────────────────────────────────────
export const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024   // 5MB
export const MAX_BOOK_FILE_SIZE_BYTES = 100 * 1024 * 1024 // 100MB

export const ALLOWED_COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
export const ALLOWED_BOOK_TYPES = [
  'application/pdf',
  'application/epub+zip',
  'application/x-mobipocket-ebook',
  'application/vnd.amazon.mobi8-ebook',
  'text/plain',
]

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>
export type RatingInput = z.infer<typeof ratingSchema>
export type SearchInput = z.infer<typeof searchSchema>
export type LibraryStatusInput = z.infer<typeof libraryStatusSchema>
export type EmailDeliveryInput = z.infer<typeof emailDeliverySchema>
export type KindleDeliveryInput = z.infer<typeof kindleDeliverySchema>
export type DownloadInput = z.infer<typeof downloadSchema>
export type BookCreateInput = z.infer<typeof bookCreateSchema>
export type BookUpdateInput = z.infer<typeof bookUpdateSchema>
export type GenreCreateInput = z.infer<typeof genreCreateSchema>
