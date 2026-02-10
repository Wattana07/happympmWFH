-- Table: completed_trips
-- สำหรับเก็บข้อมูลทัวร์จบทริป (Travel Rewards Completed Trips)

CREATE TABLE IF NOT EXISTS completed_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Title (5 languages)
  title_th TEXT NOT NULL,
  title_en TEXT,
  title_id TEXT,
  title_ms TEXT,
  title_ar TEXT,
  
  -- Description (5 languages)
  description_th TEXT,
  description_en TEXT,
  description_id TEXT,
  description_ms TEXT,
  description_ar TEXT,
  
  -- Destination (5 languages)
  destination_th TEXT,
  destination_en TEXT,
  destination_id TEXT,
  destination_ms TEXT,
  destination_ar TEXT,
  
  -- Image and metadata
  image_url TEXT,
  year INTEGER NOT NULL,
  trip_date DATE,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_completed_trips_year ON completed_trips(year);
CREATE INDEX IF NOT EXISTS idx_completed_trips_is_active ON completed_trips(is_active);
CREATE INDEX IF NOT EXISTS idx_completed_trips_trip_date ON completed_trips(trip_date);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_completed_trips_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists (for re-running the script)
DROP TRIGGER IF EXISTS trigger_update_completed_trips_updated_at ON completed_trips;

-- Trigger to auto-update updated_at
CREATE TRIGGER trigger_update_completed_trips_updated_at
  BEFORE UPDATE ON completed_trips
  FOR EACH ROW
  EXECUTE FUNCTION update_completed_trips_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE completed_trips ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running the script)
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

