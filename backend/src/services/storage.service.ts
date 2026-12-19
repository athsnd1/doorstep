import { randomUUID } from "crypto";
import { supabase, VERIFICATION_BUCKET } from "../lib/supabase.js";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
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