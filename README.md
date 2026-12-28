# Album of Voices
Next.js 15 + Neon Postgres + Cloudflare R2 + Auth.js + Stripe (env-driven).
Live: https://www.albumofvoices.com (EN) · /ua (UA). Memorial first.
Price: $39 template one-time + $29/year or $3/month. Limits/month: 50 photos,
5 videos ≤3 min, 10 audio, unlimited text. Packs: +50 photo $5, +5 video $5, +10 audio $3.
Trust rule: expired subscription => read_only, viewing/export always work, never deleted.

## Implemented
- Landing EN/UA + waitlist form, SEO metadata/hreflang/OG/Twitter/JSON-LD,
  sitemap.xml (incl. public albums), robots.txt, OG image, analytics placeholder
  (NEXT_PUBLIC_GA_ID or NEXT_PUBLIC_PLAUSIBLE_DOMAIN).
- Dashboard: create album (starts read_only until paid), list my albums.
- Editor CRUD: pages add/edit/delete/reorder, album title/access, usage counters,
  limits + read_only enforcement server-side.
- MediaRecorder voice recording, client photo compression (max ~2000px WebP),
  video duration check, R2 presigned uploads.
- Public/link/private album view, QR share, ZIP export (also in read_only).
- Stripe Checkout (template+subscription in one session, packs) and webhook
  (checkout.session.completed, invoice.paid, subscription updated/deleted =>
  active/read_only, pack credits). Env-driven: no keys in code.

## Run
cp .env.example .env.local  # fill secrets
npm install && npm run build && npm start
Run db/schema.sql in Neon SQL Editor (project green-sky-28497367).

## Env needed to go fully live
DATABASE_URL (Neon), AUTH_SECRET + Google/GitHub OAuth, R2 token + R2_PUBLIC_BASE_URL,
STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET (webhook endpoint /api/webhooks/stripe,
events: checkout.session.completed, invoice.paid, customer.subscription.updated/deleted).
Optional STRIPE_PRICE_* ids; otherwise inline prices are used.
