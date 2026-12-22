/**
 * Lightweight security headers, rate limiter, and safe error handling middleware.
 * Zero extra dependencies required.
 */

export function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
}

/**
 * Build a CORS origin validator from CORS_ORIGINS env var.
 * In development (when CORS_ORIGINS is unset), only localhost/127.0.0.1 dev origins are allowed.
 */
export function buildCorsOptions() {
  const configured = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const defaultDevOrigins = new Set([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);

  const allowedSet = configured.length > 0 ? new Set(configured) : defaultDevOrigins;

  return {
    origin(origin, callback) {
      // Allow same-origin / server-to-server / CLI probes (no Origin header)
      if (!origin || allowedSet.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not permitted by CORS policy'));
    },
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Admin-Key'],
    maxAge: 600,
  };
}

/**
 * Bounded sliding-window in-memory rate limiter.
 * Time Complexity: O(1) amortized per request.
 * Space Complexity: O(min(uniqueIPs, maxTrackedIps)).
 */
export function createRateLimiter({
  windowMs = 60_000,
  maxRequests = 120,
  maxTrackedIps = 1000,
} = {}) {
  const hits = new Map();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }, windowMs);
  if (typeof cleanup.unref === 'function') cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(ip);

    if (!entry || now >= entry.resetAt) {
      // Evict oldest entry if tracking map hits cap (prevents memory exhaustion)
      if (hits.size >= maxTrackedIps) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey !== undefined) hits.delete(oldestKey);
      }
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(ip, entry);
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }

    return next();
  };
}

/**
 * Global safe Express error handler (prevents leaking stack traces / SQL details).
 */
export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request payload.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large.' });
  }
  if (err?.message === 'Origin not permitted by CORS policy') {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }

  console.error('[API ERROR]', err?.message || err);
  return res.status(500).json({
    error: 'Internal server error. Please try again later.',
  });
}
