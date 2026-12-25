import { randomUUID } from "crypto";
import { supabase, VERIFICATION_BUCKET, LISTING_BUCKET } from "../lib/supabase.js";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

// The browser-reported mime type can be faked, so check the real file header too
function matchesSignature(buffer: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString() === "%PDF";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }
  return false;
}

export async function uploadVerificationDocument(
  file: Express.Multer.File,
  userId: string
) {
  if (!matchesSignature(file.buffer, file.mimetype)) {
    throw new Error("File content does not match its type");
  }

  // Random name: the user's original filename is never used in the path
  const storageKey = `${userId}/${randomUUID()}.${EXTENSIONS[file.mimetype]}`;

  const { error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .upload(storageKey, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) throw new Error("Failed to upload document");

  return { storageKey, mimeType: file.mimetype, fileName: file.originalname };
}

export async function deleteVerificationDocuments(keys: string[]) {
  if (keys.length === 0) return true;

  const { error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .remove(keys);

  return !error;
}

export async function uploadListingImage(
  file: Express.Multer.File,
  ownerId: string
) {
  if (!matchesSignature(file.buffer, file.mimetype)) {
    throw new Error("Image content does not match its type");
  }

  const storageKey = `${ownerId}/${randomUUID()}.${EXTENSIONS[file.mimetype]}`;

  const { error } = await supabase.storage
    .from(LISTING_BUCKET)
    .upload(storageKey, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
      // The name is unique and never reused, so browsers can cache it for a year
      cacheControl: "31536000",
    });

  if (error) throw new Error("Failed to upload image");

  const { data } = supabase.storage
    .from(LISTING_BUCKET)
    .getPublicUrl(storageKey);

  return { storageKey, imageUrl: data.publicUrl };
}

export async function deleteListingImages(keys: string[]) {
  if (keys.length === 0) return true;

  const { error } = await supabase.storage.from(LISTING_BUCKET).remove(keys);

  return !error;
}