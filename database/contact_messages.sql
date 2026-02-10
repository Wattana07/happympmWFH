-- Contact Messages Table
-- สำหรับเก็บข้อความจากหน้า Contact Us

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'unread', -- unread, read, replied, archived
  notes TEXT, -- หมายเหตุจาก admin
  replied_at TIMESTAMP WITH TIME ZONE,
  replied_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at DESC);

-- Enable RLS
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert (public form)
CREATE POLICY "Anyone can insert contact messages" 
ON contact_messages FOR INSERT 
WITH CHECK (true);

-- Policy: Only authenticated users can read
CREATE POLICY "Authenticated users can read contact messages" 
ON contact_messages FOR SELECT 
TO authenticated
USING (true);

-- Policy: Only authenticated users can update
CREATE POLICY "Authenticated users can update contact messages" 
ON contact_messages FOR UPDATE 
TO authenticated
USING (true);

-- Policy: Only admin can delete
CREATE POLICY "Only admin can delete contact messages" 
ON contact_messages FOR DELETE 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Activity Log Table
-- สำหรับบันทึกประวัติการแก้ไข

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGSERIAL PRIMARY KEY,
  -- ผูกกับ profiles แต่ถ้าลบผู้ใช้ ให้เก็บ Log ไว้และเซ็ต user_id = NULL
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_email VARCHAR(255),
  user_name VARCHAR(255),
  action VARCHAR(50) NOT NULL, -- create, update, delete, login, logout
  entity_type VARCHAR(50), -- news, event, product, user, etc.
  entity_id VARCHAR(100),
  entity_name VARCHAR(255),
  details JSONB, -- รายละเอียดเพิ่มเติม
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at DESC);

-- Enable RLS
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Only authenticated users can insert
CREATE POLICY "Authenticated users can insert activity logs" 
ON activity_logs FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Policy: Only admin can read all logs
CREATE POLICY "Admin can read all activity logs" 
ON activity_logs FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- =====================================================
-- รัน SQL นี้ใน Supabase SQL Editor เพื่อสร้างตาราง
-- =====================================================

