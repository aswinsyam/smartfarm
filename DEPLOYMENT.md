# SmartFarm — Production Deployment Guide

## Project Overview

**Stack:** PERN (PostgreSQL, Express, React, Node.js)
**Frontend:** React 18 + Vite 6 + Tailwind CSS (static SPA)
**Backend:** Express 4 + pg (PostgreSQL client)
**Database:** PostgreSQL (optional — graceful in-memory demo fallback when `DATABASE_URL` is unset)
**Build:** `npm run build` → `dist/` (Vite production build)
**Runtime:** `npm start` → Express serves API + static frontend on same origin

## Changes Made for Production

| File | Change | Reason |
|------|--------|--------|
| `index.html` | CSP `connect-src` changed from `http://localhost:5000 http://127.0.0.1:5000` to `'self'` | Production same-origin API connectivity; removes dev-only restriction |
| `server/index.js` | Added `express.static(distPath)` + SPA fallback route for `NODE_ENV=production` | Single-origin deployment: Express serves built frontend + API |
| `package.json` | Added `"start": "node server/index.js"` script | Production entry point for hosting platforms |
| `.env.production.example` | New file — production environment variable template | Secure env var management (never commit real secrets) |
| `Dockerfile` | New file — multi-stage Docker build (build frontend, run backend) | Containerised deployment option |
| `.dockerignore` | New file — excludes node_modules, dist, env files, git | Clean Docker context |
| `render.yaml` | New file — Render.com deployment manifest | One-click deployment on Render (free tier available) |

## Verified Locally (Production Mode)

- `npm test` → **12/12 pass**
- `npm run build` → **Success** (7.94s, 2014 modules, 0 errors)
- `npm audit` → **0 vulnerabilities**
- `GET /api/health` → 200, `mode: DEMO`, `database: memory-demo-fallback`
- `GET /` → Serves built `dist/index.html`
- `GET /api/garden/sensors` → 200, full telemetry payload
- `POST /api/garden/irrigation` → 200, pump toggle works
- `PATCH /api/garden/settings` → 200, threshold clamp works
- `POST /api/consultations` → 201, record stored
- SPA fallback `/some-route` → 200, serves `index.html` for client-side routing

## Deployment Architecture (Recommended)

### Option 1: Render (Free Tier) — Recommended

Render offers a combined free tier for web services + PostgreSQL.

**Steps:**
1. Create account at [render.com](https://render.com)
2. Create a PostgreSQL database: "smartfarm-db" (free tier)
3. Create a Web Service: connect your GitHub repo, use `render.yaml` or manual config
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Environment variables (from `.env.production.example`):
     - `NODE_ENV=production`
     - `DATABASE_URL` (from the Render PostgreSQL DB, auto-injected)
     - `PGSSLMODE=require`
     - `CORS_ORIGINS=https://your-app.onrender.com`
     - `ADMIN_API_KEY` (generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
     - `DATA_MODE=DEMO`
4. After deployment, update `CORS_ORIGINS` with your actual frontend URL
5. The backend serves both API and static frontend on the same origin — no separate frontend hosting needed

**Cost:** Free tier (web service sleeps after inactivity; PostgreSQL free tier available)

### Option 2: Railway

**Steps:**
1. Create account at [railway.app](https://railway.app)
2. Deploy PostgreSQL plugin
3. Deploy Node.js service from GitHub repo
4. Add environment variables
5. Railway provides a public URL and SSL automatically

**Cost:** $5/month trial credit, then pay-as-you-go

### Option 3: Docker (Self-Hosted)

```bash
docker build -t smartfarm .
docker run -p 5000:5000 \
  -e NODE_ENV=production \
  -e DATABASE_URL="postgresql://..." \
  -e PGSSLMODE=require \
  -e CORS_ORIGINS="https://your-domain.com" \
  -e ADMIN_API_KEY="your-secret-key" \
  smartfarm
```

## Environment Variables Required

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Yes | Set to `production` |
| `PORT` | No | Defaults to 5000 |
| `DATABASE_URL` | No | PostgreSQL connection string. App runs in demo mode without it |
| `PGSSLMODE` | Yes (with hosted Postgres) | Set to `require` for TLS connections |
| `CORS_ORIGINS` | Yes | Comma-separated list of allowed frontend origins |
| `ADMIN_API_KEY` | Yes | Secret for `GET /api/consultations`. Generate with `crypto.randomBytes(32).toString('hex')` |
| `DATA_MODE` | No | `DEMO` (default) or `LIVE_ESP32` |

## Security Verification Results

| Check | Status |
|-------|--------|
| `npm audit` | 0 vulnerabilities |
| CORS origin allow-list | Configured via `CORS_ORIGINS` env var |
| Rate limiting | 120 req/min global, 25 req/min for consultations |
| Admin key protection | `crypto.timingSafeEqual` constant-time comparison |
| Security headers | CSP, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| Error handling | Generic 500 messages to client; stack traces server-side only |
| Input validation | All mutating endpoints validated and clamped |
| SQL injection | Parameterized queries only |
| XSS | No `dangerouslySetInnerHTML`, `innerHTML`, or `eval()` |
| `.env` files | Gitignored; never committed |
| Debug mode | `NODE_ENV=production` disables debug |

## Build & Test Results

| Step | Command | Result |
|------|---------|--------|
| Unit tests | `npm test` | 12/12 passed |
| API integration | Verified against running server | All endpoints 200/201 |
| Production build | `npm run build` | Success, 0 errors |
| Dependency audit | `npm audit` | 0 vulnerabilities |
| Local production start | `NODE_ENV=production npm start` | Server healthy, all endpoints responding |

## Remaining Issues (Requires Your Action)

1. **Cloud account credentials needed** — I do not have access to Render, Railway, Vercel, or any cloud hosting platform. You need to:
   - Create an account on your chosen hosting platform
   - Provision a PostgreSQL database
   - Deploy the application
   - Configure environment variables

2. **Domain ownership** — If you want a custom domain (e.g., `https://smartfarm-yourname.com`), you need to own the domain and configure DNS.

3. **ADMIN_API_KEY** — You must generate and set this secret yourself. Never share it. Run: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

4. **DATABASE_URL** — You must provision PostgreSQL and provide the connection string. The app works in demo mode without it, but data won't persist across restarts.

## Instructions for Future Updates & Redeployment

### Making Changes
1. Edit source code (do not modify business logic unless intended)
2. Run `npm test` to verify tests pass
3. Run `npm run build` to rebuild frontend
4. Commit and push to your Git repository

### Redeploying
- **Render:** Push to connected GitHub repo → auto-deploys
- **Railway:** Push to connected GitHub repo → auto-deploys
- **Docker:** Rebuild image and restart container

### Database Migrations
Schema is in `server/db/schema.sql`. Run against your PostgreSQL:
```bash
psql -U <user> -d <database> -f server/db/schema.sql
```

### Rollback
Revert the Git commit and redeploy. The `npm start` entry point always runs the latest committed code.

## Important Notes

- **Demo mode:** All sensor/pump data is simulated (`DEMO MODE – SIMULATED DATA`). No real ESP32 hardware is connected. Do not market as live IoT.
- **CORS:** Update `CORS_ORIGINS` with your actual production frontend URL after deployment.
- **Consultations:** `GET /api/consultations` requires `X-Admin-Key` header matching `ADMIN_API_KEY` in production.
- **HTTPS:** Render and Railway provide automatic SSL certificates. For self-hosted Docker, use a reverse proxy (nginx, Caddy, or Traefik) with Let's Encrypt.
