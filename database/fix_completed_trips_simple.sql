-- Simple Fix for completed_trips RLS Policies
-- This allows all authenticated users to access (for testing)
-- Run this script to fix permission denied errors

-- Drop all existing policies
DROP POLICY IF EXISTS "Anyone can view active completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can view all completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can delete completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can delete completed trips" ON completed_trips;

-- Simple policies: Allow all authenticated users
-- (You can restrict to admin/editor later if needed)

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

