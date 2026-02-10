-- Check and Fix completed_trips RLS Policies
-- Run this to diagnose and fix permission issues

-- Step 1: Check if table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'completed_trips'
) AS table_exists;

-- Step 2: Check current policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'completed_trips';

-- Step 3: Check if RLS is enabled
SELECT 
  tablename,
  rowsecurity
FROM pg_tables 
WHERE tablename = 'completed_trips';

-- Step 4: Drop ALL existing policies (clean slate)
DROP POLICY IF EXISTS "Anyone can view active completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can view all completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can delete completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can delete completed trips" ON completed_trips;

-- Step 5: Enable RLS (if not already enabled)
ALTER TABLE completed_trips ENABLE ROW LEVEL SECURITY;

-- Step 6: Create simple policies (allow all authenticated users)
-- Policy: Anyone can read active trips (public access)
CREATE POLICY "Anyone can view active completed trips"
  ON completed_trips
  FOR SELECT
  USING (is_active = true);

-- Policy: Authenticated users can view all trips (including inactive)
CREATE POLICY "Authenticated users can view all completed trips"
  ON completed_trips
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can insert
CREATE POLICY "Authenticated users can insert completed trips"
  ON completed_trips
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can update
CREATE POLICY "Authenticated users can update completed trips"
  ON completed_trips
  FOR UPDATE
  USING (auth.uid() IS NOT NULL);

-- Policy: Authenticated users can delete
CREATE POLICY "Authenticated users can delete completed trips"
  ON completed_trips
  FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Step 7: Verify policies were created
SELECT 
  policyname,
  cmd,
  qual
FROM pg_policies 
WHERE tablename = 'completed_trips'
ORDER BY policyname;

