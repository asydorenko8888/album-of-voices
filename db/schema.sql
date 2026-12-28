-- Album of Voices schema for Neon Postgres 18. Run in Neon SQL Editor.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE album_access AS ENUM ('private','link','public');
CREATE TYPE album_status AS ENUM ('active','read_only');
CREATE TYPE page_type AS ENUM ('photo','video','living_photo','audio','text','gallery');
CREATE TYPE contributor_role AS ENUM ('editor','viewer');
CREATE TABLE users(id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, name TEXT, image TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE albums(id UUID PRIMARY KEY DEFAULT gen_random_uuid(), owner_id UUID NOT NULL REFERENCES users(id), template TEXT NOT NULL DEFAULT 'memorial', slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, subtitle TEXT, cover_r2_key TEXT, access album_access NOT NULL DEFAULT 'private', status album_status NOT NULL DEFAULT 'active', language TEXT NOT NULL DEFAULT 'en', subscription_ends_at TIMESTAMPTZ, deleted_at TIMESTAMPTZ, created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE pages(id UUID PRIMARY KEY DEFAULT gen_random_uuid(), album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE, position INT NOT NULL, type page_type NOT NULL, title TEXT, body TEXT, r2_key TEXT, mime_type TEXT, duration_seconds INT, created_by UUID REFERENCES users(id), created_at TIMESTAMPTZ DEFAULT now(), UNIQUE(album_id,position));
CREATE TABLE contributors(album_id UUID REFERENCES albums(id) ON DELETE CASCADE, user_id UUID REFERENCES users(id), email TEXT, role contributor_role NOT NULL DEFAULT 'viewer', invited_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY(album_id,email));
CREATE TABLE usage_monthly(album_id UUID REFERENCES albums(id) ON DELETE CASCADE, month DATE NOT NULL, photos INT NOT NULL DEFAULT 0, videos INT NOT NULL DEFAULT 0, audios INT NOT NULL DEFAULT 0, extra_photos INT NOT NULL DEFAULT 0, extra_videos INT NOT NULL DEFAULT 0, extra_audios INT NOT NULL DEFAULT 0, PRIMARY KEY(album_id,month));
CREATE TABLE purchases(id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id), album_id UUID REFERENCES albums(id), kind TEXT NOT NULL, amount_cents INT NOT NULL, stripe_id TEXT UNIQUE, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE waitlist(email TEXT PRIMARY KEY, language TEXT DEFAULT 'en', created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX idx_albums_owner ON albums(owner_id); CREATE INDEX idx_pages_album ON pages(album_id,position);
-- Trust rule: expired subscription => read_only, NEVER delete. Enforced in lib/limits.ts + cron:
-- UPDATE albums SET status='read_only' WHERE subscription_ends_at < now() AND status='active';
-- 27.12.2026 additions (idempotent, safe to re-run)
ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;
ALTER TABLE albums ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT;
CREATE INDEX IF NOT EXISTS idx_albums_stripe_sub ON albums(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_albums_public ON albums(access,updated_at) WHERE deleted_at IS NULL;
