-- First, let's create the table without RLS initially to test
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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_property_id ON property_removal_requests(property_id);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_user_id ON property_removal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_status ON property_removal_requests(request_status);

-- Grant basic permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON property_removal_requests TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO authenticated;

-- Now enable RLS with simpler policies
ALTER TABLE property_removal_requests ENABLE ROW LEVEL SECURITY;

-- Simple policy - users can only see and create their own requests
CREATE POLICY "Users can manage their own removal requests" ON property_removal_requests
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Admin policy - allow full access for admins (you can modify this based on your admin setup)
CREATE POLICY "Service role can manage all removal requests" ON property_removal_requests
  FOR ALL USING (auth.role() = 'service_role');
