# jobs-portal

Generic React jobs portal package with listings, admin, Braintrust-style hiring tools (video screening, live video chat, meeting calendar), and a Cloudflare Workers demo.

## Packages

| Path | Description |
| --- | --- |
| `packages/jobs-portal` | Publishable npm package (`jobs-portal`) |
| `apps/demo` | Cloudflare Workers + D1 demo (careers, hiring, schedule, admin) |

## Features

- Drop-in `JobListings` board with search, filters, and detail view
- `AdminPanel` for create / edit / publish / delete
- **Video call screening** — structured interview room + scorecard
- **Live video chat** — candidate ↔ recruiter session UI
- **Meeting calendar** — interviewer availability + candidate slot choice
- Self-contained CSS variables (no Tailwind required in consumers)
- Workers demo API on Hono + D1 (`/api/jobs`, `/api/hiring/*`)

## Quick start

```bash
npm install
npm run build:package
npm run db:migrate:local -w jobs-portal-demo
npm run dev
```

Open `http://127.0.0.1:5173`:

- `/` — public careers board
- `/schedule` — candidate meeting slot picker
- `/hiring` — screening / live chat / calendar workspace
- `/admin` — admin panel (token: `demo-admin`)

## Install the package

```bash
npm install jobs-portal
```

```tsx
import { JobListings, AdminPanel, HiringWorkspace } from "jobs-portal";
import "jobs-portal/styles.css";
```

See [`packages/jobs-portal/README.md`](packages/jobs-portal/README.md) for API details and how to enable hiring features.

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
