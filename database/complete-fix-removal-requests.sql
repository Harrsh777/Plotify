-- Complete fix for property removal requests
-- Run this entire script in Supabase SQL Editor

-- Step 1: Drop existing table if it has issues
DROP TABLE IF EXISTS property_removal_requests CASCADE;

-- Step 2: Create the table with proper structure
CREATE TABLE property_removal_requests (
  id SERIAL PRIMARY KEY,
  property_id INTEGER NOT NULL,
  user_id UUID NOT NULL,
  property_title TEXT NOT NULL,
  removal_reason TEXT NOT NULL,
  request_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (request_status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID -- This can be NULL
);

-- Step 3: Create indexes for performance
CREATE INDEX idx_property_removal_requests_property_id ON property_removal_requests(property_id);
CREATE INDEX idx_property_removal_requests_user_id ON property_removal_requests(user_id);
CREATE INDEX idx_property_removal_requests_status ON property_removal_requests(request_status);
CREATE INDEX idx_property_removal_requests_created_at ON property_removal_requests(created_at DESC);

-- Step 4: Grant permissions (no RLS for now)
GRANT ALL ON property_removal_requests TO authenticated;
GRANT ALL ON property_removal_requests TO anon;
GRANT ALL ON property_removal_requests TO service_role;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO anon;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO service_role;

-- Step 5: Disable RLS completely for now
ALTER TABLE property_removal_requests DISABLE ROW LEVEL SECURITY;

-- Step 6: Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_property_removal_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_property_removal_requests_updated_at ON property_removal_requests;
CREATE TRIGGER update_property_removal_requests_updated_at
  BEFORE UPDATE ON property_removal_requests
  FOR EACH ROW EXECUTE FUNCTION update_property_removal_requests_updated_at();

-- Step 7: Verify table was created
SELECT 'Table created successfully' as status, 
       table_name, 
       column_name, 
       data_type 
FROM information_schema.columns 
WHERE table_name = 'property_removal_requests' 
ORDER BY ordinal_position;
