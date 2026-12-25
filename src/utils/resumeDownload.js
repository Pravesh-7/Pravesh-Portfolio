import { API_BASE_URL } from '../services/portfolioApi.js';

export const normalizePdfFileName = (fileName) => {
  const cleaned = (fileName || 'Pravesh_Yadav_Resume')
    .trim()
    .replace(/(\.pdf)+$/i, '')
    .trim();
  return `${cleaned || 'Pravesh_Yadav_Resume'}.pdf`;
};

const isRemoteUrl = (url) =>
  typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'));

/**
 * Downloads or previews remote PDFs (including extensionless Cloudinary raw URLs)
 * as typed application/pdf Blobs with a proper .pdf filename.
 */
export async function handleResumeDownload({ event, url, fileName, previewInline = false }) {
  const targetUrl = url || '/resume.pdf';
  const safeName = normalizePdfFileName(fileName);

  if (!isRemoteUrl(targetUrl)) {
    if (previewInline && event) {
      return;
    }
    return;
  }

  if (event) {
    event.preventDefault();
  }

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const buffer = await response.arrayBuffer();
    const pdfBlob = new Blob([buffer], { type: 'application/pdf' });
    const blobUrl = window.URL.createObjectURL(pdfBlob);

    if (previewInline) {
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60_000);
      return;
    }

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10_000);
  } catch {
    const proxyUrl = `${API_BASE_URL}/portfolio/resume${previewInline ? '?inline=1' : ''}`;
    window.open(proxyUrl, '_blank', 'noopener,noreferrer');
  }
}
