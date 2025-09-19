-- Create property removal requests table
CREATE TABLE IF NOT EXISTS property_removal_requests (
  id SERIAL PRIMARY KEY,
  property_id INTEGER NOT NULL REFERENCES pending_homes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_title TEXT NOT NULL,
  removal_reason TEXT NOT NULL,
  request_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (request_status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES auth.users(id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_property_id ON property_removal_requests(property_id);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_user_id ON property_removal_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_status ON property_removal_requests(request_status);
CREATE INDEX IF NOT EXISTS idx_property_removal_requests_created_at ON property_removal_requests(created_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE property_removal_requests ENABLE ROW LEVEL SECURITY;

-- Policy for users to insert their own removal requests (simplified)
CREATE POLICY "Users can create removal requests for their own properties" ON property_removal_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy for users to view their own removal requests
CREATE POLICY "Users can view their own removal requests" ON property_removal_requests
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for admins to view all removal requests
CREATE POLICY "Admins can view all removal requests" ON property_removal_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Policy for admins to update removal requests
CREATE POLICY "Admins can update removal requests" ON property_removal_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM auth.users 
      WHERE id = auth.uid() 
      AND raw_user_meta_data->>'role' = 'admin'
    )
  );

-- Function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_property_removal_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update the updated_at timestamp
CREATE TRIGGER update_property_removal_requests_updated_at
  BEFORE UPDATE ON property_removal_requests
  FOR EACH ROW EXECUTE FUNCTION update_property_removal_requests_updated_at();

-- Grant necessary permissions
GRANT SELECT, INSERT ON property_removal_requests TO authenticated;
GRANT UPDATE ON property_removal_requests TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE property_removal_requests_id_seq TO authenticated;
