-- Fix admin access to removal requests
-- Run this in Supabase SQL Editor

-- First, let's disable RLS temporarily to test
ALTER TABLE property_removal_requests DISABLE ROW LEVEL SECURITY;

-- Grant full access to service role and authenticated users
GRANT ALL ON property_removal_requests TO service_role;
GRANT ALL ON property_removal_requests TO authenticated;
GRANT ALL ON property_removal_requests TO anon;

-- Grant sequence permissions
GRANT ALL ON SEQUENCE property_removal_requests_id_seq TO service_role;
GRANT ALL ON SEQUENCE property_removal_requests_id_seq TO authenticated;
GRANT ALL ON SEQUENCE property_removal_requests_id_seq TO anon;

-- Optional: If you want to re-enable RLS later with proper admin access
-- You can uncomment these lines after testing:

-- ALTER TABLE property_removal_requests ENABLE ROW LEVEL SECURITY;

-- -- Policy for all authenticated users (including admins)
-- CREATE POLICY "Allow all operations for authenticated users" ON property_removal_requests
--   FOR ALL USING (true) WITH CHECK (true);

-- -- Or more specific admin policy if you have admin role setup
-- CREATE POLICY "Admins can manage all removal requests" ON property_removal_requests
--   FOR ALL USING (
--     auth.jwt() ->> 'role' = 'admin' OR 
--     auth.role() = 'service_role' OR
--     auth.uid() = user_id
--   ) WITH CHECK (
--     auth.jwt() ->> 'role' = 'admin' OR 
--     auth.role() = 'service_role' OR
--     auth.uid() = user_id
--   );
