-- Grant Permissions for completed_trips table
-- This ensures authenticated users have proper access

-- Grant SELECT, INSERT, UPDATE, DELETE to authenticated role
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE completed_trips TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE completed_trips TO anon;

-- Grant usage on sequence (if using serial IDs)
-- Note: We're using UUID, so this might not be needed, but won't hurt

-- Verify grants
SELECT 
  grantee,
  privilege_type
FROM information_schema.role_table_grants 
WHERE table_name = 'completed_trips'
ORDER BY grantee, privilege_type;

