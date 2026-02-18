-- Make the bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'contact-images';

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Public read access for contact images" ON storage.objects;
DROP POLICY IF EXISTS "Public upload access for contact images" ON storage.objects;

-- Allow authenticated users to upload their own images (user_id as folder)
CREATE POLICY "Users can upload own images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'contact-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to read their own images
CREATE POLICY "Users can view own images"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'contact-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to delete their own images
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'contact-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);