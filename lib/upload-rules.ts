// Shared by the server check and the admin form's early check. Vercel functions reject request bodies over 4.5 MB.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp";

export const UPLOAD_MESSAGES = {
  empty: "Şəkil seçilməyib",
  tooBig: "Şəkil 4 MB-dan böyük ola bilməz",
  failed: "Şəkil yüklənmədi. Yenidən cəhd edin.",
  badType: "Yalnız JPG, PNG və ya WEBP şəkil yükləmək olar",
} as const;
