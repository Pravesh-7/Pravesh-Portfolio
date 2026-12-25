import { uploadBufferToCloudinary } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const FOLDER_BY_KIND = {
  profile: 'portfolio/profile',
  project: 'portfolio/projects',
  resume: 'portfolio/resume',
  general: 'portfolio/assets',
};

export const uploadAsset = async ({ file, kind = 'general' }) => {
  if (!file || !file.buffer) {
    throw new AppError('Please attach a file to upload.', 400, 'FILE_REQUIRED');
  }

  const isPdf = file.mimetype === 'application/pdf';
  const isSvg = file.mimetype === 'image/svg+xml';
  const resourceType = isPdf ? 'raw' : 'image';
  const folder = FOLDER_BY_KIND[kind] || FOLDER_BY_KIND.general;
  const maxWidth = kind === 'profile' ? 900 : 1600;

  const cleanOriginalName = isPdf
    ? `${(file.originalname || 'Pravesh_Yadav_Resume').replace(/(\.pdf)+$/i, '')}.pdf`
    : file.originalname;

  const baseName = (file.originalname || 'asset')
    .replace(/(\.[^/.]+)+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .slice(0, 48);

  const result = await uploadBufferToCloudinary(file.buffer, {
    folder,
    resourceType,
    publicId: isPdf ? `${baseName || 'resume'}-${Date.now()}.pdf` : undefined,
    transformation:
      !isPdf && !isSvg
        ? [{ width: maxWidth, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' }]
        : undefined,
  });

  let optimizedUrl = result.secure_url;
  if (
    !isPdf &&
    !isSvg &&
    optimizedUrl &&
    optimizedUrl.includes('/image/upload/') &&
    !optimizedUrl.includes('/f_auto')
  ) {
    optimizedUrl = optimizedUrl.replace(
      '/image/upload/',
      `/image/upload/f_auto,q_auto:good,c_limit,w_${maxWidth}/`
    );
  }

  return {
    url: optimizedUrl,
    publicId: result.public_id,
    resourceType: result.resource_type,
    format: result.format || (isPdf ? 'pdf' : undefined),
    bytes: result.bytes,
    originalName: cleanOriginalName,
  };
};
