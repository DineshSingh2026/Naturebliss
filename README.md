# Naturebliss

Herbal beauty and personal-care shop: browse, cart, checkout, order via WhatsApp. No online payments.

## Run locally
Needs Node.js 22+. PostgreSQL is bundled for local use.

```bash
npm install
cp .env.example .env     # set WHATSAPP_NUMBER
npm run local            # database + migrations + seed + build + API + website
```
Website: http://localhost:3000 · API: http://localhost:4000/api/health

## Layout
| Path | Contents |
|---|---|
| `frontend/` | Next.js (App Router), TypeScript, Tailwind. `app/`, `components/`, `lib/`, `public/` |
| `backend/src/` | Express REST API: routes → controllers → services, validators, middleware |
| `backend/prisma/` | Schema, migrations, seed |
| `docs/` | Deployment |

## Commands
| Command | Purpose |
|---|---|
| `npm run db:start` | Local PostgreSQL only |
| `npm run db:migrate -- --name x` | Create a migration |
| `npm run db:deploy` | Apply migrations |
| `npm run db:seed` | Add initial catalogue (never overwrites edits) |
| `npm run db:studio` | Inspect the database directly (everyday editing is done in `/admin`) |
| `npm run dev:backend` / `npm run dev:frontend` | Development servers (two terminals) |
| `npm run build` | Production build (stop the running API first on Windows) |
| `npm run start:backend` / `npm run start:frontend` | Production servers |
| `npm run typecheck` | TypeScript |
| `npm test` | End-to-end order tests against a running local site (not for production data) |

## Admin dashboard
Open `/admin`. The first owner account is created at start-up from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters). Forgotten password: set `ADMIN_RESET="true"`, restart, then remove it.

- **Owner:** orders, products, photos, categories, website content, coupons, review approval, analytics, Excel (CSV) export, team, activity log
- **Staff:** orders (including status messages, invoice and packing slip) and read-only products

Tracked stock is deducted when an order is confirmed and returned if it is cancelled. Uploaded photos are stored in the database.

**Delivery rules** are under Website content: a standard charge, different charges by state, and free delivery above an amount. Leave them empty to show "To be confirmed".

**New-order email alerts** (optional): create a free key at resend.com and set `RESEND_API_KEY`. Without your own verified domain, Resend only delivers to the address of the Resend account, so sign up with the email that should receive alerts.
