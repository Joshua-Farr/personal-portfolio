# joshfarr.com (personal-portfolio)

Marketing SPA (Vite + React) hosted on **Netlify**, plus a **Client Billing Portal** (Phases A–F).

## Billing

- **Backend:** dedicated Firebase project (Auth + Firestore + Cloud Functions) — **not** `dojo-codex` / One Piece Dojo.
- **Payments:** Stripe **test mode** only until explicit go-live — Checkout, Customer Portal, invoices, webhook → Firestore.
- **Email:** Resend (dry-run default).
- **Codex S2S:** HMAC client ready; receiver [dojo-codex#56](https://github.com/Joshua-Farr/dojo-codex/pull/56) merged — keep `enabled=false` + `BILLING_S2S_DRY_RUN=true` until approved.
- **Rollout:** [`docs/billing/ROLLOUT.md`](docs/billing/ROLLOUT.md) · setup [`SETUP.md`](docs/billing/SETUP.md) · env [`ENV.md`](docs/billing/ENV.md)

Routes: `/login`, `/admin`, `/portal`. Marketing routes unchanged.

`.firebaserc` ships with a placeholder — copy [`.firebaserc.example`](.firebaserc.example) after you create the billing project.

```bash
npm install
cd functions && npm install && npm run build && npm test
cd ..
npm run build
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite SPA |
| `npm run build` | Typecheck + production build → `dist` |
| `npm run test:e2e` | Playwright smoke (billing routes) |
| `cd functions && npm run seed -- --print-plan` | Preview Impact/Codex seed (no writes) |
| `cd functions && npm run seed` | Seed Impact / Codex config (see [`SEED.md`](docs/billing/SEED.md)) |

## Christmas 2026 gift experience

Three private gift links live on this same site:

- https://joshfarr.com/christmas-2026-Jacob-Farr
- https://joshfarr.com/christmas-2026-Dorotty-Ortega
- https://joshfarr.com/christmas-2026-Ellie-Capron

Each link loads only that recipient's present, photograph, and message.

### Update a gift

1. Add the real photograph to `public/christmas/photos/`.
2. Edit that recipient in `src/christmas/config/gifts.ts`:
   - `giftImageUrl`
   - `personalMessage`
   - `recipientName` / `senderName` if needed
   - `isActive` to show or hide the experience
3. Commit and push to `main` so Netlify rebuilds.

Jacob's reveal currently shows his custom signature logo stamp for jewelry and leather, and notes that it is being commissioned and manufactured in Lisbon, Portugal. Dorotty's reveal shows a day spa service photograph, a local day spa gift card, and her Christmas message. Ellie's reveal shows a packed suitcase of packing cubes and her Christmas message. Jacob's personalized Christmas message remains a placeholder until the real copy is provided.

### Add another recipient

1. Add a new record to `src/christmas/config/gifts.ts` with a unique `routeSlug`.
2. Add a matching route in `src/App.tsx`, or rely on the `christmas-2026-` catch-all.
3. Add the photograph under `public/christmas/photos/`.

Asset licenses are listed in `src/christmas/ASSETS.md`.
