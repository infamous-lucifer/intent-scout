# Intent Scout Specification

# Project: IntentScout — Niche Community Buying-Intent Monitor

## 1. Goal

A serverless background agent running on Cloudflare Workers that monitors public community feeds (Reddit RSS + Hacker News Algolia API), filters out noise using an LLM, scores posts for real buying or problem-solving intent (1–10), stores high-intent leads in Cloudflare D1, and sends a clean daily email digest via Resend.

## 2. Tech Stack (100% Free Tier)

- Runtime: Cloudflare Workers (TypeScript)
- Database: Cloudflare D1 (SQLite)
- Scheduling: Cloudflare Cron Triggers (2 triggers: scrape every 4 hours, send digest once daily)
- LLM: Gemini API (via standard fetch, structured JSON output)
- Email: Resend REST API (via standard fetch)

## 3. Hard Constraints (Cloudflare Free Tier Safety)

- Max 50 subrequests per Cron invocation: Fetch at most 5 sources per run, and batch all new posts (up to 15 per batch) into ONE Gemini API request instead of 1 request per post.
- All D1 queries must use indexed columns (`external_id`, `status`, `created_at`) to avoid full-table scans.
- Never hardcode API keys; use Wrangler secrets (`GEMINI_API_KEY`, `RESEND_API_KEY`, `ADMIN_TOKEN`).

## 4. Database Schema (`schema.sql`)

1. `monitors` table:
   - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
   - `source_type` (TEXT: 'reddit' | 'hn')
   - `target` (TEXT: e.g., 'SaaS', 'SEO', or HN search query)
   - `keywords` (TEXT: comma-separated filter keywords)
   - `active` (INTEGER DEFAULT 1)

2. `leads` table:
   - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
   - `external_id` (TEXT UNIQUE NOT NULL) -- prevents duplicate processing
   - `source` (TEXT NOT NULL)
   - `title` (TEXT NOT NULL)
   - `url` (TEXT NOT NULL)
   - `snippet` (TEXT)
   - `intent_score` (INTEGER NOT NULL) -- 1 to 10
   - `reason` (TEXT) -- 1-sentence explanation of why this is a lead
   - `suggested_reply` (TEXT) -- helpful, non-spammy reply draft
   - `notified` (INTEGER DEFAULT 0)
   - `created_at` (TEXT DEFAULT CURRENT_TIMESTAMP)

Indexes:

- `CREATE INDEX idx_leads_external_id ON leads(external_id);`
- `CREATE INDEX idx_leads_notified_score ON leads(notified, intent_score);`

## 5. Core Workflows

### Workflow A: Scrape & Score (Cron: `0 */4 * * *`)

1. Read active rows from `monitors`.
2. Fetch recent posts (last 6 hours) from Reddit RSS (`https://www.reddit.com/r/{target}/new/.rss`) and/or HN Algolia API (`https://hn.algolia.com/api/v1/search_by_date?query={target}&tags=story`).
3. Deduplicate against `leads.external_id` in D1.
4. Send remaining unseen posts (max 15) in ONE batched prompt to Gemini API requesting a strict JSON array:
   `[{ external_id, intent_score, reason, suggested_reply }]`
   - Scoring rubric: 8–10 = actively asking for a tool/service/recommendation or complaining about a paid competitor; 4–7 = general discussion of a pain point; 1–3 = memes, self-promo, news.
5. Insert posts with `intent_score >= 7` into `leads`.

### Workflow B: Daily Digest (Cron: `0 3 * * *` -> 8:30 AM IST)

1. Query `leads` where `notified = 0 AND intent_score >= 7` ordered by `intent_score DESC` (limit 20).
2. If count > 0, format a clean HTML email and send via Resend API.
3. Mark those lead IDs as `notified = 1`.

### Workflow C: Minimal HTTP API (`fetch()`)

- `GET /health` -> returns `{ status: "ok" }`
- `GET /leads` (protected by `Authorization: Bearer <ADMIN_TOKEN>`) -> returns latest 50 leads as JSON
- `POST /trigger-scrape` (protected) -> manually runs Workflow A for local/live testing

## 6. Build Milestones

- **Milestone 1:** Initialize Wrangler + TypeScript project, `schema.sql`, D1 local setup, and `GET /health`.
- **Milestone 2:** Implement `sources/reddit.ts` and `sources/hackernews.ts` with a unit test or local `/trigger-scrape` dry run.
- **Milestone 3:** Implement `ai/scorer.ts` (batched Gemini JSON call) and D1 deduplication/insert.
- **Milestone 4:** Implement `notify/email.ts` (Resend) and wire up both Cron Triggers.
- **Milestone 5:** Deploy to Cloudflare Workers, set secrets, and verify live Cron execution.
