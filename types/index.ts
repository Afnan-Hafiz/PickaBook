import type { Database } from './database'

// Raw DB rows
export type Book = Database['public']['Tables']['books']['Row']
export type BookInsert = Database['public']['Tables']['books']['Insert']
export type BookUpdate = Database['public']['Tables']['books']['Update']

export type Genre = Database['public']['Tables']['genres']['Row']
export type GenreInsert = Database['public']['Tables']['genres']['Insert']
export type GenreUpdate = Database['public']['Tables']['genres']['Update']

export type BookFile = Database['public']['Tables']['book_files']['Row']
export type BookFileInsert = Database['public']['Tables']['book_files']['Insert']
export type BookFileUpdate = Database['public']['Tables']['book_files']['Update']

export type Profile = Database['public']['Tables']['profiles']['Row']
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update']

export type Rating = Database['public']['Tables']['ratings']['Row']
export type UserLibraryEntry = Database['public']['Tables']['user_library']['Row']
export type DeliveryRecord = Database['public']['Tables']['delivery_records']['Row']

// Enriched / joined types used in the UI
export interface BookWithGenres extends Book {
  genres: Genre[]
}

export interface BookWithFiles extends Book {
  book_files: BookFile[]
}

export interface BookFull extends Book {
  genres: Genre[]
  book_files: BookFile[]
  user_rating?: number | null
  library_status?: UserLibraryEntry['status'] | null
}

export interface GenreWithCount extends Genre {
  book_count: number
}

// Delivery
export type DeliveryMethod = 'download' | 'email' | 'kindle'
export type DeliveryStatus = 'pending' | 'queued' | 'sent' | 'delivered' | 'failed' | 'bounced'

// Search & filter types
export interface BookSearchParams {
  q?: string
  genre?: string
  language?: string
  format?: string
  sort?: 'relevance' | 'title' | 'newest' | 'top_rated' | 'popular'
  page?: number
  limit?: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Auth
export type UserRole = 'user' | 'admin'

export interface AuthUser {
  id: string
  email: string
  profile: Profile
}

// File rights
export type FileRights = 'download_only' | 'email_allowed' | 'kindle_allowed' | 'all_allowed'
export type FileFormat = 'pdf' | 'epub' | 'mobi' | 'azw3' | 'txt' | 'djvu'

export const KINDLE_SUPPORTED_FORMATS: FileFormat[] = ['epub', 'mobi', 'azw3', 'pdf']
export const EMAIL_MAX_SIZE_BYTES = 20 * 1024 * 1024 // 20MB

// Reading list statuses
export type ReadingStatus = 'want_to_read' | 'reading' | 'finished'

export const READING_STATUS_LABELS: Record<ReadingStatus, string> = {
  want_to_read: 'Want to Read',
  reading: 'Currently Reading',
  finished: 'Finished',
}
