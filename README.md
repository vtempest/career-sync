# job-listings

Generic React job listings package with a shadcn-inspired UI, admin panel, and a Cloudflare Workers demo.

## Packages

| Path | Description |
| --- | --- |
| `packages/job-listings` | Publishable npm package (`job-listings`) |
| `apps/demo` | Cloudflare Workers + D1 demo (public board + admin) |

## Features

- Drop-in `JobListings` board with search, filters, and detail view
- `AdminPanel` for create / edit / publish / delete
- Self-contained CSS variables (no Tailwind required in consumers)
- Workers demo API on Hono + D1

## Quick start

```bash
npm install
npm run build:package
npm run db:migrate:local -w job-listings-demo
npm run dev
```

Open `http://127.0.0.1:5173`:

- `/` — public careers board
- `/admin` — admin panel (token: `demo-admin`)

## Install the package

```bash
npm install job-listings
```

```tsx
import { JobListings, AdminPanel } from "job-listings";
import "job-listings/styles.css";
```

See [`packages/job-listings/README.md`](packages/job-listings/README.md) for API details.

## Deploy the demo

```bash
cd apps/demo
npx wrangler d1 create job-listings --update-config --binding DB
npx wrangler d1 migrations apply job-listings --remote
npm run deploy
```

For an unauthenticated agent-style deploy, use `npx wrangler deploy --temporary` (claim the account within 60 minutes).

## License

MIT
