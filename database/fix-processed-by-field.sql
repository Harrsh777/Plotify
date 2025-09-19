-- Fix the processed_by field to allow NULL values and handle admin processing
-- Run this in Supabase SQL Editor

-- Update the processed_by field to allow NULL values (it should already allow this)
ALTER TABLE property_removal_requests ALTER COLUMN processed_by DROP NOT NULL;

-- Update any existing records that have invalid UUIDs
-- Cast UUID to text first, then use regex
UPDATE property_removal_requests 
SET processed_by = NULL 
WHERE processed_by IS NOT NULL 
  AND processed_by::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- Add a comment to clarify the field
COMMENT ON COLUMN property_removal_requests.processed_by IS 'UUID of the admin user who processed the request, or NULL if processed by system';
