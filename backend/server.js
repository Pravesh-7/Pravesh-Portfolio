import { pathToFileURL } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.set('trust proxy', 1);

// Security HTTP headers (allow cross-origin API & media responses for Vercel frontend)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const isLocalDevOrigin = (origin) =>
  !env.isProduction &&
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || '');

const isSameProjectVercelOrigin = (origin, host) => {
  if (!origin) return false;
  if (host && (origin === `https://${host}` || origin === `http://${host}`)) {
    return true;
  }
  return Boolean(process.env.VERCEL && /^https:\/\/pravesh-portfolio[a-z0-9-]*\.vercel\.app$/i.test(origin));
};

// CORS policy allowing configured frontend origin(s), same-site Vercel previews, local dev ports, and non-browser clients
app.use((req, res, next) =>
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        env.allowedOrigins.includes(origin) ||
        isLocalDevOrigin(origin) ||
        isSameProjectVercelOrigin(origin, req.headers.host)
      ) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })(req, res, next)
);

// Rate limiting on API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
    },
  },
});

app.use(express.json({ limit: '512kb' }));
app.use(express.urlencoded({ extended: true, limit: '512kb' }));

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Pravesh Yadav Portfolio Backend API',
    health: '/api/health',
  });
});

app.use('/api', apiLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const isDirectExecution =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  app.listen(env.port, () => {
    console.log(
      `Portfolio backend listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });
}

export default app;
