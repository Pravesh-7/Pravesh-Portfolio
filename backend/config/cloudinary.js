import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';
import { AppError } from '../middleware/errorHandler.js';

let configured = false;

/**
 * Checks whether Cloudinary credentials are configured.
 */
export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinaryCloudName &&
      env.cloudinaryApiKey &&
      env.cloudinaryApiSecret
  );
}

/**
 * Configures and returns the Cloudinary v2 client or throws 503 if unconfigured.
 */
export function requireCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary is not configured. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      503,
      'CLOUDINARY_NOT_CONFIGURED'
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

/**
 * Uploads an in-memory file Buffer to Cloudinary via upload_stream.
 */
export function uploadBufferToCloudinary(buffer, options = {}) {
  const client = requireCloudinary();

  return new Promise((resolve, reject) => {
    const hasExplicitPublicId = Boolean(options.publicId);
    const uploadOptions = {
      folder: options.folder || 'portfolio/assets',
      resource_type: options.resourceType || 'auto',
      use_filename: !hasExplicitPublicId,
      unique_filename: !hasExplicitPublicId,
      ...(hasExplicitPublicId ? { public_id: options.publicId } : {}),
      ...(options.transformation ? { transformation: options.transformation } : {}),
    };

    const uploadStream = client.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          return reject(
            new AppError(
              error.message || 'Cloudinary upload failed.',
              502,
              'CLOUDINARY_UPLOAD_FAILED'
            )
          );
        }
        return resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
}
