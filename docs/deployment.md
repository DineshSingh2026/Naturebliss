# Deployment

1. Create a managed PostgreSQL database (Neon, Supabase, Railway, RDS…).
2. Set environment variables from `.env.example`: `DATABASE_URL`, `WHATSAPP_NUMBER`, `SITE_URL` (public https address), `API_URL` (address the website uses to reach the API), `API_PORT`.
3. Build: `npm ci && npm run build`. `API_URL` must be set at build time.
4. Release: `npm run db:deploy`, then `npm run db:seed` once.
5. Run two processes behind HTTPS: `npm run start:backend` (keep private) and `npm run start:frontend` (public).

Notes
- Never use the bundled local database or its password in production.
- Order rate limiting is per API instance and relies on the proxy passing `X-Forwarded-For`; verify limits behind your host's proxy.
- Turn on daily database backups; orders contain customer addresses.
- Product images and videos are served from `frontend/public`.

## Render (Blueprint)
1. Render dashboard → **New → Blueprint** → connect this repository → **Apply**. `render.yaml` creates the web service and database.
2. Later pushes to `main` deploy automatically.
3. For a custom domain, add it in the service settings and set `SITE_URL` to it, then redeploy.

Free plan limits: the service sleeps after 15 minutes without visitors (about a minute to wake), and a free database expires 30 days after creation. Upgrade both before taking real orders.

## Admin login
Add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters) to the service's environment variables before the first start with the dashboard, then sign in at `/admin` and change the password.
