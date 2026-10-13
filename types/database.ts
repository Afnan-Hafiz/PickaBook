export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// ─── Row types ───────────────────────────────────────────────────────────────

export interface BookRow {
  id: string
  title: string
  slug: string
  description: string | null
  short_summary: string | null
  author: string
  authors: string[]
  publisher: string | null
  isbn: string | null
  publication_date: string | null
  language: string
  cover_image_path: string | null
  average_rating: number
  rating_count: number
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
}

export interface GenreRow {
  id: string
  name: string
  slug: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BookGenreRow {
  book_id: string
  genre_id: string
}

export interface BookFileRow {
  id: string
  book_id: string
  storage_path: string
  file_format: 'pdf' | 'epub' | 'mobi' | 'azw3' | 'txt' | 'djvu'
  file_size_bytes: number | null
  checksum: string | null
  original_filename: string | null
  rights: 'download_only' | 'email_allowed' | 'kindle_allowed' | 'all_allowed'
  is_available: boolean
  created_at: string
  updated_at: string
}

export interface ProfileRow {
  id: string
  display_name: string | null
  preferred_email: string | null
  kindle_email: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string
}

export interface RatingRow {
  id: string
  book_id: string
  user_id: string
  rating: number
  created_at: string
  updated_at: string
}

export interface UserLibraryRow {
  id: string
  user_id: string
  book_id: string
  status: 'want_to_read' | 'reading' | 'finished'
  created_at: string
  updated_at: string
}

export interface DeliveryRecordRow {
  id: string
  user_id: string
  book_id: string
  file_id: string | null
  delivery_method: 'download' | 'email' | 'kindle'
  recipient_email: string | null
  status: 'pending' | 'queued' | 'sent' | 'delivered' | 'failed' | 'bounced'
  failure_reason: string | null
  provider_message_id: string | null
  created_at: string
  updated_at: string
}

// ─── Database schema type for Supabase client generics ───────────────────────

export interface Database {
  public: {
    Tables: {
      books: {
        Row: BookRow
        Insert: Omit<BookRow, 'id' | 'created_at' | 'updated_at' | 'average_rating' | 'rating_count'> & {
          id?: string
          created_at?: string
          updated_at?: string
          average_rating?: number
          rating_count?: number
          authors?: string[]
        }
        Update: Partial<Database['public']['Tables']['books']['Insert']>
      }
      genres: {
        Row: GenreRow
        Insert: Omit<GenreRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['genres']['Insert']>
      }
      book_genres: {
        Row: BookGenreRow
        Insert: BookGenreRow
        Update: Partial<BookGenreRow>
      }
      book_files: {
        Row: BookFileRow
        Insert: Omit<BookFileRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['book_files']['Insert']>
      }
      profiles: {
        Row: ProfileRow
        Insert: Omit<ProfileRow, 'created_at' | 'updated_at' | 'role'> & {
          role?: 'user' | 'admin'
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      ratings: {
        Row: RatingRow
        Insert: Omit<RatingRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['ratings']['Insert']>
      }
      user_library: {
        Row: UserLibraryRow
        Insert: Omit<UserLibraryRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['user_library']['Insert']>
      }
      delivery_records: {
        Row: DeliveryRecordRow
        Insert: Omit<DeliveryRecordRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['delivery_records']['Insert']>
      }
    }
    Views: {
      [key: string]: {
        Row: Record<string, unknown>
      }
    }
    Functions: {
      [key: string]: {
        Args: Record<string, unknown>
        Returns: unknown
      }
    }
    Enums: {
      book_status: 'draft' | 'published' | 'archived'
      file_format: 'pdf' | 'epub' | 'mobi' | 'azw3' | 'txt' | 'djvu'
      delivery_method: 'download' | 'email' | 'kindle'
      delivery_status: 'pending' | 'queued' | 'sent' | 'delivered' | 'failed' | 'bounced'
      user_role: 'user' | 'admin'
      reading_status: 'want_to_read' | 'reading' | 'finished'
      file_rights: 'download_only' | 'email_allowed' | 'kindle_allowed' | 'all_allowed'
    }
  }
}
