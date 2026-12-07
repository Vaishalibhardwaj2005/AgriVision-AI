import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getCloudinary } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';

const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const LOCAL_PREFIX = 'local:';

const uploadToCloudinary = (cloudinary, buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'agrivision-ai/scans', resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

const saveLocally = async (buffer, mimeType) => {
  const filename = `${Date.now()}-${crypto.randomUUID()}.${EXTENSIONS[mimeType] || 'jpg'}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  const baseUrl = (process.env.PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/$/, '');
  return { url: `${baseUrl}/uploads/${filename}`, publicId: `${LOCAL_PREFIX}${filename}` };
};

/**
 * Stores an image. Uses Cloudinary when configured, otherwise the local
 * uploads/ folder (served at /uploads) so the app works without any account.
 */
export const uploadImage = async (buffer, mimeType) => {
  const cloudinary = getCloudinary();
  try {
    if (cloudinary) {
      const result = await uploadToCloudinary(cloudinary, buffer);
      return { url: result.secure_url, publicId: result.public_id };
    }
    return await saveLocally(buffer, mimeType);
  } catch (error) {
    console.error('[Storage] image upload failed:', error.message);
    throw new ApiError(502, 'Could not store the uploaded image. Please try again.');
  }
};

/** Best-effort delete. Failures are logged but never block the request. */
export const deleteImage = async (publicId) => {
  if (!publicId) return;
  try {
    if (publicId.startsWith(LOCAL_PREFIX)) {
      // basename() guards against path traversal in stored ids.
      const filename = path.basename(publicId.slice(LOCAL_PREFIX.length));
      await fs.unlink(path.join(UPLOAD_DIR, filename));
      return;
    }
    const cloudinary = getCloudinary();
    if (cloudinary) await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('[Storage] image delete failed:', error.message);
  }
};
