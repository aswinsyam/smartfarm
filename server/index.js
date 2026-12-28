import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { closeDatabase, initDatabase, isDatabaseConnected } from './db/pool.js';
import gardenRoutes from './routes/garden.js';
import consultationRoutes from './routes/consultations.js';
import {
  buildCorsOptions,
  createRateLimiter,
  errorHandler,
  securityHeaders,
} from './middleware/security.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityHeaders);
app.use(express.json({ limit: '64kb' }));

// CORS and rate limiting apply only to API routes, not static assets
app.use('/api', cors(buildCorsOptions()));
app.use('/api', createRateLimiter({ windowMs: 60_000, maxRequests: 120 }));

// Health check endpoint (reports Express + PostgreSQL status)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    stack: 'PERN',
    mode: process.env.DATA_MODE === 'LIVE_ESP32' ? 'LIVE_ESP32' : 'DEMO',
    database: isDatabaseConnected() ? 'connected' : 'memory-demo-fallback',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/garden', gardenRoutes);
app.use('/api/consultations', createRateLimiter({ windowMs: 60_000, maxRequests: 25 }), consultationRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Serve built frontend static files in production (no CORS — same origin)
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist');
  app.use(express.static(distPath));
  // Missing asset files must return 404, not SPA HTML
  app.use('/assets/*', (_req, res) => {
    res.status(404).send('Not found');
  });
  // SPA fallback for unknown frontend routes
  app.get(/^(?!\/api|\/assets).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.use(errorHandler);

let server = null;

async function start() {
  await initDatabase();
  server = app.listen(PORT, () => {
    console.log(`[API] SmartFarm PERN server listening on http://localhost:${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`[API] Received ${signal}. Closing server and DB pool...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await closeDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
