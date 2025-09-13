-- Fix Supabase Storage Bucket Configuration
-- This ensures images are publicly accessible

-- ============================================
-- 1. UPDATE STORAGE BUCKET POLICIES
-- ============================================

-- Make the KanpurRealty bucket publicly readable
UPDATE storage.buckets 
SET public = true 
WHERE name = 'KanpurRealty';

-- ============================================
-- 2. CREATE STORAGE POLICIES
-- ============================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;

-- Create public read policy for all objects in KanpurRealty bucket
CREATE POLICY "Public read access" ON storage.objects
FOR SELECT USING (bucket_id = 'KanpurRealty');

-- Create upload policy for authenticated users
CREATE POLICY "Authenticated users can upload" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'KanpurRealty' 
  AND auth.role() = 'authenticated'
);

-- Create update policy for authenticated users
CREATE POLICY "Authenticated users can update" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'KanpurRealty' 
  AND auth.role() = 'authenticated'
);

-- Create delete policy for authenticated users
CREATE POLICY "Authenticated users can delete" ON storage.objects
FOR DELETE USING (
  bucket_id = 'KanpurRealty' 
  AND auth.role() = 'authenticated'
);

-- ============================================
-- 3. VERIFY BUCKET CONFIGURATION
-- ============================================

SELECT 
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets 
WHERE name = 'KanpurRealty';

-- ============================================
-- 4. TEST IMAGE ACCESS
-- ============================================

-- List some files in the bucket to verify access
SELECT 
  name,
  bucket_id,
  created_at,
  updated_at
FROM storage.objects 
WHERE bucket_id = 'KanpurRealty'
LIMIT 5;

-- ============================================
-- 5. FINAL STATUS
-- ============================================

SELECT 
  'Storage bucket configuration completed!' as status,
  'Images should now be publicly accessible' as result,
  'Test by accessing an image URL directly' as next_step;
