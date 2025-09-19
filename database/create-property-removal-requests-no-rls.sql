-- Create the table without RLS for initial testing
-- You can run this in Supabase SQL Editor first to test

CREATE TABLE IF NOT EXISTS property_removal_requests (
  id SERIAL PRIMARY KEY,
  property_id INTEGER NOT NULL,
  user_id UUID NOT NULL,
  property_title TEXT NOT NULL,
  removal_reason TEXT NOT NULL,
  request_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID
);

-- Create basic indexes
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_user_id ON property_removal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_status ON property_removal_requests(request_status);

-- Grant permissions to authenticated users
GRANT ALL ON property_removal_requests TO authenticated;
GRANT ALL ON SEQUENCE property_removal_requests_id_seq TO authenticated;

-- Disable RLS for now (you can enable it later once it's working)
ALTER TABLE property_removal_requests DISABLE ROW LEVEL SECURITY;
