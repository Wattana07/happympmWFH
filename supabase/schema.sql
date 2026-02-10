-- =====================================================
-- HAPPY MPM CMS DATABASE SCHEMA
-- Run this SQL in Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. PROFILES TABLE (User profiles with roles)
-- =====================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  -- Roles:
  -- admin            : สิทธิ์เต็มระบบ
  -- editor           : แก้ไขคอนเทนต์ได้ทุกส่วน (ยกเว้นเมนู Admin-only)
  -- marketing        : ทีมการตลาด – เน้นข่าว/โปรโมชัน/เครื่องมือธุรกิจ ฯลฯ
  -- branch_manager   : ทีมสาขา – เน้นจัดการสาขา
  -- viewer           : ดูอย่างเดียว (ไม่มีสิทธิ์แก้ไข)
  role TEXT DEFAULT 'viewer' CHECK (
    role IN ('admin', 'editor', 'marketing', 'branch_manager', 'viewer')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 2. PAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  title JSONB NOT NULL DEFAULT '{"th": "", "en": ""}',
  description JSONB DEFAULT '{"th": "", "en": ""}',
  content JSONB DEFAULT '[]',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  seo_settings JSONB DEFAULT '{}',
  created_by UUID REFERENCES profiles(id),
  updated_by UUID REFERENCES profiles(id),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

-- Pages policies
CREATE POLICY "Published pages are viewable by everyone"
  ON pages FOR SELECT
  USING (status = 'published');

CREATE POLICY "Editors can view all pages"
  ON pages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Editors can insert pages"
  ON pages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Editors can update pages"
  ON pages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Admins can delete pages"
  ON pages FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Indexes
CREATE INDEX idx_pages_slug ON pages(slug);
CREATE INDEX idx_pages_status ON pages(status);
CREATE INDEX idx_pages_created_at ON pages(created_at);

-- =====================================================
-- 3. PAGE VERSIONS TABLE (History)
-- =====================================================
CREATE TABLE IF NOT EXISTS page_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID REFERENCES pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  content JSONB NOT NULL,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE page_versions ENABLE ROW LEVEL SECURITY;

-- Page versions policies
CREATE POLICY "Editors can view page versions"
  ON page_versions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Editors can insert page versions"
  ON page_versions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

-- Index
CREATE INDEX idx_page_versions_page ON page_versions(page_id);

-- =====================================================
-- 4. MEDIA TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  alt_text JSONB DEFAULT '{"th": "", "en": ""}',
  folder TEXT DEFAULT 'uploads',
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE media ENABLE ROW LEVEL SECURITY;

-- Media policies
CREATE POLICY "Media is viewable by everyone"
  ON media FOR SELECT
  USING (true);

CREATE POLICY "Editors can upload media"
  ON media FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Editors can update media"
  ON media FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Admins can delete media"
  ON media FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Index
CREATE INDEX idx_media_folder ON media(folder);
CREATE INDEX idx_media_created_at ON media(created_at);

-- =====================================================
-- 5. SITE SETTINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Settings policies
CREATE POLICY "Settings are viewable by everyone"
  ON site_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage settings"
  ON site_settings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Index
CREATE INDEX idx_site_settings_key ON site_settings(key);

-- =====================================================
-- 6. COMPONENTS TABLE (Component Registry)
-- =====================================================
CREATE TABLE IF NOT EXISTS components (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  display_name JSONB NOT NULL,
  category TEXT NOT NULL,
  icon TEXT,
  default_props JSONB DEFAULT '{}',
  prop_schema JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE components ENABLE ROW LEVEL SECURITY;

-- Components policies
CREATE POLICY "Components are viewable by everyone"
  ON components FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage components"
  ON components FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- 7. PAGE TEMPLATES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS page_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name JSONB NOT NULL DEFAULT '{"th": "", "en": ""}',
  description JSONB,
  thumbnail_url TEXT,
  content JSONB DEFAULT '[]',
  category TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE page_templates ENABLE ROW LEVEL SECURITY;

-- Templates policies
CREATE POLICY "Templates are viewable by editors"
  ON page_templates FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Admins can manage templates"
  ON page_templates FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- STORAGE BUCKET SETUP
-- Run these in Supabase Dashboard > Storage
-- =====================================================

-- Create 'media' bucket (do this in Supabase Dashboard)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);

-- Storage policies (run in SQL Editor)
-- Allow public read access
CREATE POLICY "Public Access"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'media' 
    AND auth.role() = 'authenticated'
  );

-- Allow users to update their uploads
CREATE POLICY "Users can update own uploads"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'media' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow admins to delete
CREATE POLICY "Admins can delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'media'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- =====================================================
-- INSERT DEFAULT DATA
-- =====================================================

-- Insert default site settings
INSERT INTO site_settings (key, value) VALUES
  ('site_name', '{"th": "Happy MPM", "en": "Happy MPM"}'),
  ('primary_color', '"#2563eb"'),
  ('secondary_color', '"#1e40af"'),
  ('accent_color', '"#f59e0b"'),
  ('font_family', '"Kanit, sans-serif"')
ON CONFLICT (key) DO NOTHING;

-- Insert default components
INSERT INTO components (name, display_name, category, icon, default_props, sort_order) VALUES
  ('section', '{"th": "เซคชั่น", "en": "Section"}', 'layout', 'LayoutTemplate', '{"backgroundColor": "#ffffff", "padding": {"top": 60, "bottom": 60}}', 1),
  ('container', '{"th": "คอนเทนเนอร์", "en": "Container"}', 'layout', 'Square', '{"maxWidth": "1200px"}', 2),
  ('grid', '{"th": "กริด", "en": "Grid"}', 'layout', 'LayoutGrid', '{"columns": 3, "gap": 24}', 3),
  ('heading', '{"th": "หัวข้อ", "en": "Heading"}', 'basic', 'Type', '{"text": {"th": "หัวข้อใหม่", "en": "New Heading"}, "level": "h2"}', 10),
  ('text', '{"th": "ข้อความ", "en": "Text"}', 'basic', 'AlignLeft', '{"content": {"th": "ข้อความ...", "en": "Text..."}}', 11),
  ('image', '{"th": "รูปภาพ", "en": "Image"}', 'basic', 'Image', '{"src": "", "alt": {"th": "", "en": ""}}', 12),
  ('button', '{"th": "ปุ่ม", "en": "Button"}', 'basic', 'MousePointer', '{"text": {"th": "คลิก", "en": "Click"}, "variant": "primary"}', 13),
  ('divider', '{"th": "เส้นแบ่ง", "en": "Divider"}', 'basic', 'Minus', '{"style": "solid", "color": "#e5e7eb"}', 14),
  ('spacer', '{"th": "ช่องว่าง", "en": "Spacer"}', 'basic', 'MoveVertical', '{"height": 40}', 15),
  ('video', '{"th": "วิดีโอ", "en": "Video"}', 'media', 'Play', '{"src": "", "autoplay": false}', 20),
  ('gallery', '{"th": "แกลเลอรี่", "en": "Gallery"}', 'media', 'Images', '{"images": [], "columns": 3}', 21),
  ('heroSection', '{"th": "Hero Section", "en": "Hero Section"}', 'happympm', 'Layout', '{"title": {"th": "", "en": ""}, "subtitle": {"th": "", "en": ""}}', 30),
  ('productCard', '{"th": "การ์ดสินค้า", "en": "Product Card"}', 'happympm', 'Package', '{"image": "", "name": {"th": "", "en": ""}}', 31),
  ('promotionCard', '{"th": "การ์ดโปรโมชั่น", "en": "Promotion Card"}', 'happympm', 'Tag', '{"image": "", "title": {"th": "", "en": ""}}', 32),
  ('teamMember', '{"th": "สมาชิกทีม", "en": "Team Member"}', 'happympm', 'User', '{"image": "", "name": {"th": "", "en": ""}, "position": {"th": "", "en": ""}}', 33),
  ('contactForm', '{"th": "ฟอร์มติดต่อ", "en": "Contact Form"}', 'forms', 'Mail', '{"submitText": {"th": "ส่ง", "en": "Submit"}}', 40)
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- 8. SITE CONTENT TABLE (Editable content for homepage)
-- =====================================================
CREATE TABLE IF NOT EXISTS site_content (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  section_id TEXT NOT NULL,           -- e.g., 'hero', 'products', 'promotions'
  content_key TEXT NOT NULL,          -- e.g., 'title', 'subtitle', 'description'
  content_value_th TEXT,              -- Thai content
  content_value_en TEXT,              -- English content
  content_type TEXT DEFAULT 'text',   -- 'text', 'richtext', 'image', 'video', 'json'
  metadata JSONB DEFAULT '{}',        -- Additional data (e.g., image alt, video poster)
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES profiles(id),
  
  UNIQUE(section_id, content_key)
);

-- Enable RLS
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Policies for site_content
CREATE POLICY "Anyone can view active site content"
  ON site_content FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all site content"
  ON site_content FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Editors can insert site content"
  ON site_content FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Editors can update site content"
  ON site_content FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

CREATE POLICY "Admins can delete site content"
  ON site_content FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Grant permissions
GRANT SELECT ON site_content TO anon;
GRANT ALL ON site_content TO authenticated;

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_site_content_section ON site_content(section_id);
CREATE INDEX IF NOT EXISTS idx_site_content_active ON site_content(is_active);

-- Trigger to update updated_at
CREATE TRIGGER update_site_content_updated_at
  BEFORE UPDATE ON site_content
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- DEFAULT HOMEPAGE CONTENT (Thai/English)
-- =====================================================
INSERT INTO site_content (section_id, content_key, content_value_th, content_value_en, content_type, sort_order) VALUES
  -- Hero Section
  ('hero', 'video_url', '/hero.mp4', '/hero.mp4', 'video', 1),
  ('hero', 'title', 'Happy MPM', 'Happy MPM', 'text', 2),
  ('hero', 'subtitle', 'เราพัฒนาชีวิต บนธุรกิจที่ดีกว่า', 'We develop lives on better business', 'text', 3),
  
  -- Products Section
  ('products', 'title', 'สินค้าคุณภาพ', 'Quality Products', 'text', 1),
  ('products', 'subtitle', 'ผลิตภัณฑ์ที่ได้รับการรับรองคุณภาพ', 'Quality certified products', 'text', 2),
  
  -- Promotions Section
  ('promotions', 'title', 'โปรโมชั่นพิเศษ', 'Special Promotions', 'text', 1),
  ('promotions', 'view_all_text', 'ดูทั้งหมด', 'View All', 'text', 2),
  
  -- Join Business Section
  ('join-business', 'title', 'ร่วมธุรกิจกับเรา', 'Join Our Business', 'text', 1),
  ('join-business', 'subtitle', 'โอกาสทางธุรกิจที่ดีที่สุด', 'The best business opportunity', 'text', 2),
  ('join-business', 'view_all_text', 'ดูทั้งหมด', 'View All', 'text', 3),
  
  -- News Section
  ('all-news', 'title', 'ข่าวสารและบทความ', 'News & Articles', 'text', 1),
  ('all-news', 'view_all_text', 'ดูทั้งหมด', 'View All', 'text', 2),
  
  -- Business Tools Section
  ('business-tools', 'title', 'เครื่องมือธุรกิจ', 'Business Tools', 'text', 1),
  ('business-tools', 'subtitle', 'เครื่องมือที่ช่วยให้ธุรกิจของคุณเติบโต', 'Tools to help your business grow', 'text', 2),
  
  -- Contact Section
  ('contact-us', 'title', 'ติดต่อเรา', 'Contact Us', 'text', 1),
  ('contact-us', 'phone', '02-642-5425', '02-642-5425', 'text', 2),
  ('contact-us', 'email', 'info@happympm.com', 'info@happympm.com', 'text', 3),
  ('contact-us', 'address', '123 ถนนพระราม 9 กรุงเทพฯ 10310', '123 Rama 9 Road, Bangkok 10310', 'text', 4),
  ('contact-us', 'business_hours', '09.00 - 18.00 น.', '09.00 - 18.00', 'text', 5),
  
  -- Footer
  ('footer', 'copyright', '© 2024 Happy MPM. สงวนลิขสิทธิ์', '© 2024 Happy MPM. All rights reserved.', 'text', 1)
ON CONFLICT (section_id, content_key) DO NOTHING;

-- =====================================================
-- HELPFUL QUERIES
-- =====================================================

-- Make first user admin (run after first signup)
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';

-- Check all tables
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Check profiles
-- SELECT * FROM profiles;

-- Check pages
-- SELECT * FROM pages;

-- Check site content
-- SELECT * FROM site_content ORDER BY section_id, sort_order;

