# Blumaq Diamonds

MERN e-commerce platform for Blumaq Diamonds jewellery.

## Structure

```
blumaq-store/     HTML reference site (read-only)
User-site/        React + Vite customer site (port 5173)
Admin-panel/      React + Vite admin panel (port 5174)
Backend/          Node + Express + MongoDB API (port 5000)
docs/             Design documentation
scripts/audit/    Inventory and baseline tools
e2e/              Playwright end-to-end tests
```

## Prerequisites

- Node.js 24+
- MongoDB 7+ running as a **single-node replica set** (required for transactions), or Atlas
- Google Chrome (for Playwright and baseline capture)

### MongoDB replica set (local, one-time)

```
mongod --replSet rs0 --dbpath <your-data-dir>
mongosh --eval "rs.initiate()"
```

## Setup

### CMD

```cmd
cd Backend
copy .env.example .env
REM Edit .env with real secrets
npm install
npm run dev

REM In a new terminal:
cd User-site
copy .env.example .env
npm install
npm run dev

REM In a new terminal:
cd Admin-panel
copy .env.example .env
npm install
npm run dev
```

### PowerShell

```powershell
# If npm is blocked by execution policy, use npm.cmd instead of npm.

cd Backend
Copy-Item .env.example .env
# Edit .env with real secrets
npm.cmd install
npm.cmd run dev

# In a new terminal:
cd User-site
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev

# In a new terminal:
cd Admin-panel
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

## Running tests

### Unit and integration tests

```
# From project root (runs Backend + User-site tests):
npm test

# Individual:
cd Backend && npm test
cd User-site && npm test
```

### End-to-end tests (requires running services + MongoDB)

```
npx playwright test
```

## Documentation

See `docs/` for the full design documentation:

- `MASTER_SPECIFICATION.md` — consolidated requirements
- `DEVELOPMENT_PLAN.md` — phased delivery plan
- `PROGRESS.md` — current status and pending decisions
- `UI_REFERENCE.md` — customer site audit
- `DATABASE_SCHEMA.md` — MongoDB schema design
- `API_DOCUMENTATION.md` — REST API design
- `PERMISSION_MATRIX.md` — RBAC model
- `GRIDFS_ASSET_ARCHITECTURE.md` — media storage
- `PRICING_ENGINE.md` — pricing rules and open questions
- `SECURITY_REQUIREMENTS.md` — security controls
- `MIGRATION_PLAN.md` — static and legacy data migration
- `TEST_PLAN.md` — testing strategy
