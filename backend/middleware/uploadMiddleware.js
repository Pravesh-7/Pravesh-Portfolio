import multer from 'multer';
import { AppError } from './errorHandler.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
  fileFilter(_req, file, callback) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return callback(
        new AppError(
          'Unsupported file type. Upload JPEG, PNG, WEBP, SVG, GIF, or PDF files only.',
          400,
          'INVALID_FILE_TYPE'
        )
      );
    }
    return callback(null, true);
  },
});

/**
 * Handles single multipart file upload under field name "file" with clean error forwarding.
 */
export function handleSingleFileUpload(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          new AppError(
            'File exceeds the 5 MB size limit.',
            400,
            'FILE_TOO_LARGE'
          )
        );
      }
      return next(new AppError(err.message, 400, 'UPLOAD_ERROR'));
    }

    return next(err);
  });
}
