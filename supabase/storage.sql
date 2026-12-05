-- Fernando Lopez (Member 1) - Group 8
-- Dec 4, 2026
--
-- This script makes the animal-photos bucket in Supabase Storage, where admins upload the animal photos.
-- It has no inputs, it only needs to be run once on the Supabase project before anyone uploads a photo.
-- The bucket is public, so anyone can view a photo through its link without logging in, which is what the gallery and animal pages need.
-- It only accepts JPG, PNG and WebP images up to 5 MB, so large or wrong files are rejected by Supabase even if someone skips our form.
-- Who can upload, replace and delete photos is set in security-rules.sql, which only allows admins, and running this again does not make a second bucket.

-- photo bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('animal-photos', 'animal-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;