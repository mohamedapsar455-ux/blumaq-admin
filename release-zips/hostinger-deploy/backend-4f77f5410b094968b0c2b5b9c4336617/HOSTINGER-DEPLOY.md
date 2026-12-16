# Hostinger Node.js deployment

## Application setup

- Set the application root to this directory (the directory containing `package.json`).
- Use Node.js 20 or newer.
- Use `src/server.js` as the startup file, or the package `start` script (`npm start`).
- Install production dependencies with `npm install --omit=dev`.
- Use the port assigned by Hostinger. Do not hard-code a different listener port.

## Production environment

Set these values in Hostinger's environment-variable panel, then restart the Node.js application:

- `NODE_ENV=production`
- `LOCAL_ADMIN_AUTH_BYPASS=false`
- `DEV_PREVIEW_DRAFTS=false`
- `MONGODB_URI` to the production MongoDB Atlas URI
- `MONGODB_DB_NAME` to the production database name (not a development database)
- `JWT_STAFF_SECRET`, `JWT_CUSTOMER_SECRET`, `REFRESH_TOKEN_SECRET`, and `CSRF_SECRET` to unique random secrets of at least 32 characters
- `CREDENTIAL_ENCRYPTION_KEY` to a stable base64 encoded 32-byte key
- `USER_SITE_URL=https://dear-floralwhite-swan-57.hostingersite.com`
- `ADMIN_PANEL_URL=https://restored-red-mantis-19.hostingersite.com`

MongoDB must support transactions (Atlas replica sets do). After restarting, check `/api/health`; it should return HTTP 200 with `status: online` and `db: connected`.

Never upload a `.env` file or commit real credentials. Keep the production credentials only in Hostinger's environment settings.
