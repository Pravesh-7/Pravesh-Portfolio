import app from '../backend/server.js';

export default function handler(req, res) {
  const rawUrl = req.url || '/api';

  try {
    const parsed = new URL(rawUrl, 'https://localhost');
    const rewrittenPath = parsed.searchParams.get('__path');

    if (rewrittenPath !== null) {
      parsed.searchParams.delete('__path');
      const remainingQuery = parsed.searchParams.toString();
      const normalizedPath = rewrittenPath.replace(/^\/+/, '');
      req.url = `/api${normalizedPath ? `/${normalizedPath}` : ''}${
        remainingQuery ? `?${remainingQuery}` : ''
      }`;
    } else if (rawUrl === '/api/index.js') {
      req.url = '/api';
    }
  } catch {
    // Keep original req.url if URL parsing fails
  }

  return app(req, res);
}
