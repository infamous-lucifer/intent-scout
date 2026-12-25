# IntentScout

A serverless, event-driven background agent on **Cloudflare Workers** that monitors public developer and SaaS communities, filters noise using batched LLM scoring, stores high-intent leads in **Cloudflare D1**, and delivers a daily email digest via **Resend**—operating end-to-end on **$0/month** free-tier infrastructure.

## The Problem

Tracking buying intent or competitor complaints across communities like Hacker News and Reddit manually takes hours, while commercial social-listening tools cost $100+/month. Naive AI scripts that send one LLM request per post quickly hit API rate limits, blow through serverless subrequest caps, and repeatedly re-score the same noise.

**IntentScout** solves this with a lightweight, fault-isolated ingestion pipeline that deduplicates before inference, batches up to 15 unseen posts into a single structured Gemini API call, and runs autonomously on Cloudflare Cron Triggers.

---

## Architecture

```mermaid
flowchart LR
    subgraph Triggers["Cloudflare Cron Triggers"]
        C1["Every 4 Hours\n0 */4 * * *"]
        C2["Daily 03:00 UTC\n0 3 * * *"]
    end

    subgraph Worker["Cloudflare Worker (TypeScript)"]
        M["Load Active Monitors"]
        S["Fetch Sources\n(HN Algolia / Reddit RSS)"]
        D["Deduplicate vs. D1\n(Indexed external_id)"]
        AI["Batched Scoring\nGemini 2.5 Flash JSON"]
        EM["Format & Send Digest\nResend REST API"]
        UI["Protected API & Dashboard\n(Bearer ADMIN_TOKEN)"]
    end

    DB[("Cloudflare D1\n(SQLite: monitors, leads)")]

    C1 --> M --> S --> D --> AI --> DB
    C2 --> DB --> EM
    UI <--> DB
```

## Screenshots

### Web Dashboard — High-Intent Leads
![IntentScout Dashboard - High-Intent Leads](docs/dashboard-leads.jpg)

### Web Dashboard — Monitor Management
![IntentScout Dashboard - Monitors](docs/dashboard-monitors.jpg)

### Daily Digest Email (Resend)
![IntentScout Daily Digest Email](docs/digest-email.jpg)

## Key Engineering Decisions

- **Batched Structured Inference (Subrequest & Token Efficiency):** Cloudflare Workers Free tier caps each invocation at 50 subrequests. Rather than making 1 LLM call per post, IntentScout batches up to 15 unseen posts into a single `fetch` call to `gemini-2.5-flash` with `responseMimeType: "application/json"`, enforcing a strict JSON array contract (`external_id`, `intent_score`, `reason`, `suggested_reply`).
- **Zero Re-Scoring Deduplication:** Every scored post—including low-intent noise (`intent_score < 7`)—is recorded in D1 using `INSERT OR IGNORE` on an indexed `external_id`. Subsequent Cron runs skip already-evaluated posts instead of burning API quota on the same threads.
- **Per-Source Fault Isolation:** Monitors execute sequentially inside isolated error boundaries. If an upstream source throttles datacenter IPs (e.g., anonymous Reddit RSS returning `404`/`429`), the error is logged without interrupting ingestion for healthy sources like Hacker News Algolia.
- **Zero-Dependency Edge Runtime:** Uses native Web `fetch` against the Gemini, Algolia, and Resend REST APIs—no heavy Node SDKs, minimal bundle size, and fast cold starts. HTML entities and tags from upstream feeds are normalized before storage and email rendering.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Cloudflare Workers (TypeScript) |
| Database | Cloudflare D1 (SQLite with indexed queries) |
| Scheduling | Cloudflare Cron Triggers |
| AI Scoring | Gemini 2.5 Flash REST API (Structured JSON) |
| Notifications | Resend REST API |
| Interface | Protected REST API + Zero-Build HTML Dashboard |

## Endpoints & Schedule

### Cron Triggers

- `0 */4 * * *` — Runs the scrape, deduplication, and batched Gemini scoring pipeline.
- `0 3 * * *` — Queries unnotified leads (`intent_score >= 7`), sends the HTML digest via Resend, and marks them `notified = 1`.

### HTTP Routes

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health check (`{ "status": "ok" }`) |
| `GET` | `/` | Public shell | Zero-build dashboard UI (authenticates API calls via `sessionStorage`) |
| `GET` | `/leads` | Bearer Token | Returns recent high-intent leads (`intent_score >= 7`) |
| `POST` | `/trigger-scrape` | Bearer Token | Manually runs the scrape & score workflow |
| `POST` | `/trigger-digest` | Bearer Token | Manually sends the digest email for unnotified leads |
| `GET` | `/monitors` | Bearer Token | Returns all monitors (active and paused) |
| `POST` | `/monitors` | Bearer Token | Creates a new active monitor (`hn` or `reddit`) |
| `PATCH` | `/monitors/:id` | Bearer Token | Toggles or sets a monitor's `active` status (`0`/`1`) |
| `DELETE` | `/monitors/:id` | Bearer Token | Deletes a monitor by ID |

## Local Development

### 1. Install & Configure Secrets

```bash
git clone https://github.com/infamous-lucifer/intent-scout.git
cd intent-scout
npm install
```

Create a `.dev.vars` file in the project root (gitignored):

```env
GEMINI_API_KEY=your_gemini_api_key
RESEND_API_KEY=your_resend_api_key
DIGEST_TO_EMAIL=you@example.com
ADMIN_TOKEN=choose_a_local_token
```

### 2. Initialize Local D1 Database

```bash
npx wrangler d1 execute intent-scout-db --local --file=./schema.sql
npx wrangler d1 execute intent-scout-db --local --command="INSERT INTO monitors (source_type, target, keywords, active) VALUES ('hn', 'Ask HN recommend', NULL, 1), ('hn', 'alternative', NULL, 1);"
```

### 3. Run Locally

```bash
npx wrangler dev
```

Trigger a test scrape and inspect saved leads:

```bash
curl -s -X POST -H "Authorization: Bearer choose_a_local_token" http://localhost:8787/trigger-scrape | python3 -m json.tool
curl -s -H "Authorization: Bearer choose_a_local_token" http://localhost:8787/leads | python3 -m json.tool
```

## Production Deployment

1. **Create & bind remote D1 database:**
   ```bash
   npx wrangler d1 create intent-scout-db
   ```
   Paste the generated `database_id` into `wrangler.jsonc`, then apply the schema:
   ```bash
   npx wrangler d1 execute intent-scout-db --remote --file=./schema.sql
   ```

2. **Upload encrypted secrets:**
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put DIGEST_TO_EMAIL
   npx wrangler secret put ADMIN_TOKEN
   ```

3. **Deploy:**
   ```bash
   npx wrangler deploy
   ```

## Roadmap

- [ ] Reddit OAuth2 (`oauth.reddit.com`) client to bypass anonymous datacenter RSS rate limits
- [ ] Additional API-friendly sources (Lobsters, Dev.to, GitHub Discussions)
- [ ] Custom domain verification in Resend for multi-recipient digests
