-- PickaBook Database Migration
-- Run in order against your Supabase project

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- GENRES
-- ============================================================
CREATE TABLE IF NOT EXISTS genres (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_genres_slug ON genres(slug);
CREATE INDEX IF NOT EXISTS idx_genres_active ON genres(is_active);

-- ============================================================
-- BOOKS
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  short_summary TEXT,
  author TEXT NOT NULL,
  authors TEXT[] DEFAULT '{}',
  publisher TEXT,
  isbn TEXT,
  publication_date DATE,
  language TEXT NOT NULL DEFAULT 'English',
  cover_image_path TEXT,
  average_rating NUMERIC(3,2) DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_books_slug ON books(slug);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_rating ON books(average_rating DESC);
CREATE INDEX IF NOT EXISTS idx_books_created ON books(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_books_title_trgm ON books USING GIN (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_books_author_trgm ON books USING GIN (author gin_trgm_ops);

-- ============================================================
-- BOOK_GENRES (many-to-many)
-- ============================================================
CREATE TABLE IF NOT EXISTS book_genres (
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (book_id, genre_id)
);

CREATE INDEX IF NOT EXISTS idx_book_genres_genre ON book_genres(genre_id);
CREATE INDEX IF NOT EXISTS idx_book_genres_book ON book_genres(book_id);

-- ============================================================
-- BOOK_FILES
-- ============================================================
CREATE TABLE IF NOT EXISTS book_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  file_format TEXT NOT NULL CHECK (file_format IN ('pdf','epub','mobi','azw3','txt','djvu')),
  file_size_bytes BIGINT,
  checksum TEXT,
  original_filename TEXT,
  rights TEXT NOT NULL DEFAULT 'download_only' CHECK (rights IN ('download_only','email_allowed','kindle_allowed','all_allowed')),
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_files_book ON book_files(book_id);
CREATE INDEX IF NOT EXISTS idx_book_files_format ON book_files(file_format);
CREATE INDEX IF NOT EXISTS idx_book_files_available ON book_files(is_available);

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  preferred_email TEXT,
  kindle_email TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- RATINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(book_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_ratings_book ON ratings(book_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user ON ratings(user_id);

-- ============================================================
-- USER_LIBRARY (reading lists)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'want_to_read' CHECK (status IN ('want_to_read','reading','finished')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, book_id)
);

CREATE INDEX IF NOT EXISTS idx_user_library_user ON user_library(user_id);
CREATE INDEX IF NOT EXISTS idx_user_library_book ON user_library(book_id);

-- ============================================================
-- DELIVERY_RECORDS
-- ============================================================
CREATE TABLE IF NOT EXISTS delivery_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  file_id UUID REFERENCES book_files(id) ON DELETE SET NULL,
  delivery_method TEXT NOT NULL CHECK (delivery_method IN ('download','email','kindle')),
  recipient_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','queued','sent','delivered','failed','bounced')),
  failure_reason TEXT,
  provider_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_delivery_user ON delivery_records(user_id);
CREATE INDEX IF NOT EXISTS idx_delivery_book ON delivery_records(book_id);
CREATE INDEX IF NOT EXISTS idx_delivery_status ON delivery_records(status);

-- ============================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['genres','books','book_files','profiles','ratings','user_library','delivery_records']
  LOOP
    EXECUTE format('
      CREATE TRIGGER trg_%I_updated_at
      BEFORE UPDATE ON %I
      FOR EACH ROW EXECUTE FUNCTION update_updated_at()',
      t, t);
  END LOOP;
END;
$$;

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, display_name, preferred_email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- TRIGGER: recalculate average rating
-- ============================================================
CREATE OR REPLACE FUNCTION recalculate_book_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_book_id UUID;
BEGIN
  target_book_id := COALESCE(NEW.book_id, OLD.book_id);
  UPDATE books
  SET
    average_rating = COALESCE((SELECT AVG(rating)::NUMERIC(3,2) FROM ratings WHERE book_id = target_book_id), 0),
    rating_count   = (SELECT COUNT(*) FROM ratings WHERE book_id = target_book_id)
  WHERE id = target_book_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_rating_change
AFTER INSERT OR UPDATE OR DELETE ON ratings
FOR EACH ROW EXECUTE FUNCTION recalculate_book_rating();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Books: public read for published, admins can do anything
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
CREATE POLICY books_public_read ON books FOR SELECT USING (status = 'published');
CREATE POLICY books_admin_all ON books FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Genres: public read
ALTER TABLE genres ENABLE ROW LEVEL SECURITY;
CREATE POLICY genres_public_read ON genres FOR SELECT USING (is_active = TRUE);
CREATE POLICY genres_admin_all ON genres FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Book files: authenticated users can read available files; admins full access
ALTER TABLE book_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY book_files_auth_read ON book_files FOR SELECT USING (
  is_available = TRUE AND auth.role() = 'authenticated'
);
CREATE POLICY book_files_admin_all ON book_files FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Book genres: public read
ALTER TABLE book_genres ENABLE ROW LEVEL SECURITY;
CREATE POLICY book_genres_public_read ON book_genres FOR SELECT USING (TRUE);
CREATE POLICY book_genres_admin_all ON book_genres FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Profiles: users see/edit own; admins see all
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_own ON profiles FOR ALL USING (id = auth.uid());
CREATE POLICY profiles_admin_read ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Ratings: public can read; authenticated users manage own ratings
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY ratings_public_read ON ratings FOR SELECT USING (TRUE);
CREATE POLICY ratings_own_insert ON ratings FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY ratings_own_update ON ratings FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY ratings_own_delete ON ratings FOR DELETE USING (user_id = auth.uid());

-- User library: users manage own
ALTER TABLE user_library ENABLE ROW LEVEL SECURITY;
CREATE POLICY library_own ON user_library FOR ALL USING (user_id = auth.uid());

-- Delivery records: users see own
ALTER TABLE delivery_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY delivery_own_read ON delivery_records FOR SELECT USING (user_id = auth.uid());
CREATE POLICY delivery_own_insert ON delivery_records FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY delivery_admin_all ON delivery_records FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
