-- Create contacts table
CREATE TABLE public.contacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  image_url TEXT,
  linkedin_url TEXT,
  raw_note TEXT,
  name TEXT,
  role TEXT,
  company TEXT,
  key_insight TEXT,
  ai_status TEXT NOT NULL DEFAULT 'pending' CHECK (ai_status IN ('pending', 'complete', 'failed'))
);

-- Enable Row Level Security
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- For now, allow all operations (no auth required for MVP)
-- This is a personal networking app
CREATE POLICY "Allow all operations on contacts"
ON public.contacts
FOR ALL
USING (true)
WITH CHECK (true);

-- Create storage bucket for contact images
INSERT INTO storage.buckets (id, name, public)
VALUES ('contact-images', 'contact-images', true);

-- Allow public read access to contact images
CREATE POLICY "Public read access for contact images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'contact-images');

-- Allow public upload to contact images
CREATE POLICY "Public upload access for contact images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'contact-images');

-- Enable realtime for contacts
ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;