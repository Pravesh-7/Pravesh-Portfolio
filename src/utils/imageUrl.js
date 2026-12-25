/**
 * Injects Cloudinary automatic format/quality/resize transformations for raster images
 * while leaving local paths, SVGs, and non-Cloudinary URLs unchanged.
 */
export function optimizeImageUrl(url, maxWidth = 900) {
  if (!url || typeof url !== 'string') return url || '';

  const trimmed = url.trim();
  if (!trimmed.includes('res.cloudinary.com') || !trimmed.includes('/image/upload/')) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.endsWith('.svg') || lower.includes('/f_auto') || lower.includes('/q_auto')) {
    return trimmed;
  }

  const widthParam = Number.isFinite(maxWidth) && maxWidth > 0 ? `,c_limit,w_${Math.round(maxWidth)}` : '';
  return trimmed.replace('/image/upload/', `/image/upload/f_auto,q_auto:good${widthParam}/`);
}
