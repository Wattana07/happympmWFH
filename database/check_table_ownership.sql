-- Check table ownership and schema
SELECT 
  schemaname,
  tablename,
  tableowner
FROM pg_tables 
WHERE tablename = 'completed_trips';

-- Check if table is in public schema
SELECT 
  table_schema,
  table_name,
  table_type
FROM information_schema.tables 
WHERE table_name = 'completed_trips';

-- Force refresh policies (sometimes needed)
NOTIFY pgrst, 'reload schema';

