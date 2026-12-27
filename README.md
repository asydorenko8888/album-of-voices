# Album of Voices MVP scaffold
Next.js 15 + Neon Postgres + Cloudflare R2 + Auth.js. Memorial first.
## Run
cp .env.example .env.local  # fill secrets
npm install && npm run dev
Run db/schema.sql in Neon SQL Editor (project green-sky-28497367).
## Env needed from owner
DATABASE_URL (Neon Connect), AUTH_SECRET + Google/GitHub OAuth, R2_ACCOUNT_ID/ACCESS_KEY/SECRET (Cloudflare R2 API token, bucket album-of-voices), Stripe keys later.
## Not done
Stripe checkout/webhooks, real auth persistence, editor CRUD wiring, ZIP export, video transcoding, domain purchase/deploy.
