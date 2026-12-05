-- Fernando Lopez (Member 1) - Group 8
-- Dec 4, 2026
--
-- This script makes the animal-photos bucket in Supabase Storage.
-- It has no inputs and only needs to be run once.
-- The bucket is public so anyone can view the photos.
-- It only accepts JPG, PNG and WebP images up to 5 MB.
-- Only admins can upload or delete photos, which is set in security-rules.sql.

-- photo bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('animal-photos', 'animal-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;