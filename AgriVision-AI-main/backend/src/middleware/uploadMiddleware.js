import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const maxBytes = () => Number(process.env.MAX_IMAGE_SIZE_MB || 5) * 1024 * 1024;

// Files are kept in memory: they go straight to Gemini, then to storage.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes(), files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(ApiError.badRequest('Only JPG, PNG or WEBP images are allowed'));
    }
    cb(null, true);
  },
});

/** Detects the real image type from the file's first bytes (the client-sent MIME type can be faked). */
const detectImageType = (buffer) => {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  return null;
};

const verifyImage = (req, res, next) => {
  if (!req.file) {
    return next(ApiError.badRequest('An image file is required (form field name: "image")'));
  }
  const realType = detectImageType(req.file.buffer);
  if (!realType) {
    return next(ApiError.badRequest('The uploaded file is not a valid JPG, PNG or WEBP image'));
  }
  req.file.mimetype = realType;
  next();
};

export const uploadSingleImage = [upload.single('image'), verifyImage];
