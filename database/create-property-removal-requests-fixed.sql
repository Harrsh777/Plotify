-- Drop the table if it exists to start fresh
DROP TABLE IF EXISTS property_removal_requests;

-- Create the table WITHOUT foreign key constraints to avoid reference issues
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
  processed_by UUID
);

-- Create indexes for better performance
CREATE INDEX idx_property_removal_requests_property_id ON property_removal_requests(property_id);
CREATE INDEX idx_property_removal_requests_user_id ON property_removal_requests(user_id);
CREATE INDEX idx_property_removal_requests_status ON property_removal_requests(request_status);
CREATE INDEX idx_property_removal_requests_created_at ON property_removal_requests(created_at DESC);

-- Grant all permissions to authenticated users (we'll restrict later)
GRANT ALL ON property_removal_requests TO authenticated;
GRANT ALL ON property_removal_requests TO anon;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO anon;

-- Disable RLS completely for now
ALTER TABLE property_removal_requests DISABLE ROW LEVEL SECURITY;

-- Function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_property_removal_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update the updated_at timestamp
DROP TRIGGER IF EXISTS update_property_removal_requests_updated_at ON property_removal_requests;
CREATE TRIGGER update_property_removal_requests_updated_at
  BEFORE UPDATE ON property_removal_requests
  FOR EACH ROW EXECUTE FUNCTION update_property_removal_requests_updated_at();
