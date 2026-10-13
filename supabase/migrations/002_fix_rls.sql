-- Fix RLS Infinite Recursion on profiles
-- Run this in your Supabase SQL Editor

-- 1. Helper function marked SECURITY DEFINER so checking role does NOT trigger profiles RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  IF user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Update profiles policy
DROP POLICY IF EXISTS profiles_admin_read ON public.profiles;
CREATE POLICY profiles_admin_read ON public.profiles FOR SELECT USING (
  public.is_admin(auth.uid())
);

-- 3. Update books policy
DROP POLICY IF EXISTS books_admin_all ON public.books;
CREATE POLICY books_admin_all ON public.books FOR ALL USING (
  public.is_admin(auth.uid())
);

-- 4. Update genres policy
DROP POLICY IF EXISTS genres_admin_all ON public.genres;
CREATE POLICY genres_admin_all ON public.genres FOR ALL USING (
  public.is_admin(auth.uid())
);

-- 5. Update book_files policy
DROP POLICY IF EXISTS book_files_admin_all ON public.book_files;
CREATE POLICY book_files_admin_all ON public.book_files FOR ALL USING (
  public.is_admin(auth.uid())
);

-- 6. Update book_genres policy
DROP POLICY IF EXISTS book_genres_admin_all ON public.book_genres;
CREATE POLICY book_genres_admin_all ON public.book_genres FOR ALL USING (
  public.is_admin(auth.uid())
);

-- 7. Update delivery_records policy
DROP POLICY IF EXISTS delivery_admin_all ON public.delivery_records;
CREATE POLICY delivery_admin_all ON public.delivery_records FOR ALL USING (
  public.is_admin(auth.uid())
);
