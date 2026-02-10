-- FINAL FIX for completed_trips RLS Policies
-- This script will fix the permission denied error
-- Run this in Supabase SQL Editor

-- Step 1: Drop ALL existing policies
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'completed_trips') 
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON completed_trips';
    END LOOP;
END $$;

-- Step 2: Verify RLS is enabled
ALTER TABLE completed_trips ENABLE ROW LEVEL SECURITY;

-- Step 3: Create simple policies that allow authenticated users
-- Policy 1: Anyone can read active trips (public)
CREATE POLICY "public_view_active_trips"
  ON completed_trips
  FOR SELECT
  USING (is_active = true);

-- Policy 2: Authenticated users can view ALL trips (including inactive)
CREATE POLICY "authenticated_view_all_trips"
  ON completed_trips
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy 3: Authenticated users can insert
CREATE POLICY "authenticated_insert_trips"
  ON completed_trips
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Policy 4: Authenticated users can update
CREATE POLICY "authenticated_update_trips"
  ON completed_trips
  FOR UPDATE
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Policy 5: Authenticated users can delete
CREATE POLICY "authenticated_delete_trips"
  ON completed_trips
  FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Step 4: Verify policies were created
SELECT 
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'completed_trips'
ORDER BY policyname;

