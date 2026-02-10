-- Fix RLS Policies for completed_trips table
-- Run this script if you're getting "permission denied" errors in admin panel

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view active completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can view all completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can insert completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can update completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Admin/Editor can delete completed trips" ON completed_trips;
DROP POLICY IF EXISTS "Authenticated users can delete completed trips" ON completed_trips;

-- Policy: Anyone can read active trips (public access)
CREATE POLICY "Anyone can view active completed trips"
  ON completed_trips
  FOR SELECT
  USING (is_active = true);

-- Policy: Authenticated users (admin/editor) can view all trips (including inactive) - for admin panel
CREATE POLICY "Authenticated users can view all completed trips"
  ON completed_trips
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- Policy: Only admin/editor can insert
CREATE POLICY "Admin/Editor can insert completed trips"
  ON completed_trips
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- Policy: Only admin/editor can update
CREATE POLICY "Admin/Editor can update completed trips"
  ON completed_trips
  FOR UPDATE
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- Policy: Only admin/editor can delete
CREATE POLICY "Admin/Editor can delete completed trips"
  ON completed_trips
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor')
    )
  );

