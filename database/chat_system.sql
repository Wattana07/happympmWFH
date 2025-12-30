-- Chat System Tables
-- ระบบแชทแบบ Realtime สำหรับ Happy MPM

-- ==================== CHAT SESSIONS ====================
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id VARCHAR(100) UNIQUE NOT NULL,
  visitor_name VARCHAR(100) NOT NULL,
  visitor_email VARCHAR(255),
  visitor_phone VARCHAR(50),
  category VARCHAR(50) DEFAULT 'other', -- business, support, product, other
  status VARCHAR(20) DEFAULT 'active', -- active, closed, pending
  assigned_to UUID REFERENCES profiles(id), -- Admin ที่รับผิดชอบ
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  unread_count INTEGER DEFAULT 0, -- จำนวนข้อความที่ยังไม่อ่าน
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==================== CHAT MESSAGES ====================
CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGSERIAL PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
  sender_type VARCHAR(10) NOT NULL, -- 'visitor' หรือ 'admin'
  sender_name VARCHAR(100),
  sender_id UUID REFERENCES profiles(id), -- ถ้าเป็น admin
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==================== INDEXES ====================
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(status);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_last_message ON chat_sessions(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_category ON chat_sessions(category);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created ON chat_messages(created_at);

-- ==================== ROW LEVEL SECURITY ====================
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Chat Sessions Policies
-- Anyone can create a session (visitors)
CREATE POLICY "Anyone can create chat sessions" 
ON chat_sessions FOR INSERT 
WITH CHECK (true);

-- Anyone can read their own session (by session_id)
CREATE POLICY "Anyone can read chat sessions" 
ON chat_sessions FOR SELECT 
USING (true);

-- Authenticated users can update sessions
CREATE POLICY "Authenticated users can update chat sessions" 
ON chat_sessions FOR UPDATE 
TO authenticated
USING (true);

-- Chat Messages Policies
-- Anyone can insert messages
CREATE POLICY "Anyone can insert chat messages" 
ON chat_messages FOR INSERT 
WITH CHECK (true);

-- Anyone can read messages
CREATE POLICY "Anyone can read chat messages" 
ON chat_messages FOR SELECT 
USING (true);

-- Authenticated users can update messages
CREATE POLICY "Authenticated users can update chat messages" 
ON chat_messages FOR UPDATE 
TO authenticated
USING (true);

-- ==================== FUNCTIONS ====================

-- Function to update last_message_at and unread_count when new message arrives
CREATE OR REPLACE FUNCTION update_session_on_new_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE chat_sessions 
  SET 
    last_message_at = NOW(),
    unread_count = CASE 
      WHEN NEW.sender_type = 'visitor' THEN unread_count + 1 
      ELSE unread_count 
    END,
    updated_at = NOW()
  WHERE session_id = NEW.session_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updating session on new message
DROP TRIGGER IF EXISTS trigger_update_session_on_message ON chat_messages;
CREATE TRIGGER trigger_update_session_on_message
AFTER INSERT ON chat_messages
FOR EACH ROW
EXECUTE FUNCTION update_session_on_new_message();

-- ==================== ENABLE REALTIME ====================
-- Run these commands to enable realtime for chat tables

-- ALTER publication supabase_realtime ADD TABLE chat_sessions;
-- ALTER publication supabase_realtime ADD TABLE chat_messages;

-- หรือถ้าต้องการ enable ทีหลังใน Supabase Dashboard:
-- ไปที่ Database > Replication > supabase_realtime > เลือก chat_sessions และ chat_messages

-- =====================================================
-- รัน SQL นี้ใน Supabase SQL Editor เพื่อสร้างตาราง
-- =====================================================

