/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 4, 2026
 *
 * This file holds the settings and one helper for animal photos stored in Supabase Storage.
 * It lists the bucket name, the biggest file size allowed and the image types allowed, so the form and the API use the same values.
 * getPhotoPath takes a photo's public link, which is what the animals table saves in image_url.
 * It finds the part of the link after the bucket name, which is the file's path inside the bucket.
 * It gives back that path so the photo can be deleted, or null if the link is empty or does not point to our bucket.
 */

// photo settings, these match the bucket made in supabase/storage.sql
export const PHOTO_BUCKET = "animal-photos";
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// turns a public photo link into the file path inside the bucket
export const getPhotoPath = (url: string | null | undefined) => {
  if (!url) {
    return null;
  }

  const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
  const start = url.indexOf(marker);

  return start === -1 ? null : decodeURIComponent(url.slice(start + marker.length));
};