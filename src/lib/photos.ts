/*
 * Fernando Lopez (Member 1) - Group 8
 * Dec 4, 2026
 *
 * This file holds the settings for animal photos in Supabase Storage.
 * It lists the bucket name, the size limit and the allowed image types.
 * getPhotoPath takes a photo's public link from image_url.
 * It gives back the file's path in the bucket so the photo can be deleted.
 * It gives back null if the link is empty or not from our bucket.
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