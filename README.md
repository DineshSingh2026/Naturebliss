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
| `npm run db:studio` | Edit prices, stock, products and settings until the admin dashboard exists |
| `npm run dev:backend` / `npm run dev:frontend` | Development servers (two terminals) |
| `npm run build` | Production build (stop the running API first on Windows) |
| `npm run start:backend` / `npm run start:frontend` | Production servers |
| `npm run typecheck` | TypeScript |
| `npm test` | End-to-end order tests against a running local site (not for production data) |

## Editing without code (via `db:studio`)
- Price: `ProductVariant.price`
- Sold out: `Inventory.inStock`
- Photos: put files in `frontend/public/images/products/`, add a `ProductImage` row (`/images/products/name.webp`), then rebuild
- `WebsiteSetting`: `announcement`, `codEnabled` (true/false), `deliveryCharge` (empty = "To be confirmed")
- New category: add a `Category` row; menu and page appear automatically

## Not built yet
Admin dashboard and login (tables exist), image uploads, stock deduction on order confirmation.
