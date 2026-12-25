import { fetchRedditRss } from "./sources/reddit";
import { fetchHackerNews } from "./sources/hackernews";
import type { RawPost, SourceType } from "./sources/types";
import { scorePostsWithGemini } from "./ai/scorer";
import { sendDigestEmail, type DigestResult } from "./notify/email";
import { renderDashboardHtml } from "./ui/dashboard";
import {
  createMonitor,
  deleteMonitor,
  filterUnseenPosts,
  getActiveMonitors,
  getAllMonitors,
  getRecentLeads,
  getUnnotifiedHighIntentLeads,
  insertLeads,
  markLeadsNotified,
  setMonitorActive,
  type ScoredLeadInput,
} from "./db/queries";

export interface Env {
  DB: D1Database;
  GEMINI_API_KEY: string;
  RESEND_API_KEY: string;
  DIGEST_TO_EMAIL: string;
  ADMIN_TOKEN?: string;
}

const MAX_POSTS_TO_SCORE = 15;
const CRON_SCRAPE = "0 */4 * * *";
const CRON_DIGEST = "0 3 * * *";

interface ScrapeSummary {
  fetched: number;
  unseen: number;
  scored: number;
  recorded: number;
  saved: number;
  errors: string[];
  saved_leads: ScoredLeadInput[];
}

function isAuthorized(request: Request, env: Env): boolean {
  if (!env.ADMIN_TOKEN) {
    // Allow unauthenticated access in local dev when ADMIN_TOKEN is unset.
    return true;
  }
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${env.ADMIN_TOKEN}`;
}

function parseMonitorId(pathname: string): number | null {
  const match = pathname.match(/^\/monitors\/(\d+)$/);
  if (!match) return null;
  const id = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

/**
 * Workflow A: Fetch active monitors, deduplicate against D1, batch-score
 * up to 15 unseen posts with Gemini, and persist ALL scored posts to `leads`
 * so low-scoring posts are never re-scored on future runs.
 */
async function runScrapeWorkflow(env: Env): Promise<ScrapeSummary> {
  const monitors = await getActiveMonitors(env.DB);
  const fetchedPosts: RawPost[] = [];
  const errors: string[] = [];

  for (const monitor of monitors) {
    const result =
      monitor.source_type === "reddit"
        ? await fetchRedditRss(monitor.target, monitor.keywords)
        : await fetchHackerNews(monitor.target);

    fetchedPosts.push(...result.posts);
    if (result.error) {
      errors.push(result.error);
    }
  }

  const unseenPosts = await filterUnseenPosts(env.DB, fetchedPosts);
  const batchToScore = unseenPosts.slice(0, MAX_POSTS_TO_SCORE);

  let scoredCount = 0;
  let insertedAll: ScoredLeadInput[] = [];

  if (batchToScore.length > 0) {
    try {
      const scores = await scorePostsWithGemini(batchToScore, env.GEMINI_API_KEY);
      scoredCount = scores.length;

      const postById = new Map(batchToScore.map((p) => [p.external_id, p]));
      const leadsToInsert: ScoredLeadInput[] = [];

      for (const score of scores) {
        const post = postById.get(score.external_id);
        if (!post) continue;

        leadsToInsert.push({
          external_id: post.external_id,
          source: post.source,
          title: post.title,
          url: post.url,
          snippet: post.snippet,
          intent_score: score.intent_score,
          reason: score.reason,
          suggested_reply: score.suggested_reply,
        });
      }

      insertedAll = await insertLeads(env.DB, leadsToInsert);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      errors.push(message);
    }
  }

  const savedLeads = insertedAll.filter((lead) => lead.intent_score >= 7);

  return {
    fetched: fetchedPosts.length,
    unseen: unseenPosts.length,
    scored: scoredCount,
    recorded: insertedAll.length,
    saved: savedLeads.length,
    errors,
    saved_leads: savedLeads,
  };
}

/**
 * Workflow B: Query unnotified high-intent leads, send daily digest email
 * via Resend, and mark them as notified only after a successful send.
 */
async function runDigestWorkflow(env: Env): Promise<DigestResult> {
  const leads = await getUnnotifiedHighIntentLeads(env.DB, 20);
  if (leads.length === 0) {
    return { sent: false, count: 0 };
  }

  const result = await sendDigestEmail(leads, {
    apiKey: env.RESEND_API_KEY,
    to: env.DIGEST_TO_EMAIL,
  });

  if (result.sent) {
    await markLeadsNotified(
      env.DB,
      leads.map((lead) => lead.id),
    );
  }

  return result;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Public dashboard shell (no sensitive data embedded in HTML).
    if (request.method === "GET" && url.pathname === "/") {
      return new Response(renderDashboardHtml(), {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({ status: "ok" });
    }

    if (request.method === "GET" && url.pathname === "/leads") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      const limitParam = Number(url.searchParams.get("limit") ?? "50");
      const limit = Number.isFinite(limitParam) ? limitParam : 50;
      const leads = await getRecentLeads(env.DB, limit);
      return Response.json({ count: leads.length, leads });
    }

    // Monitor CRUD routes (protected by ADMIN_TOKEN).
    if (request.method === "GET" && url.pathname === "/monitors") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      const monitors = await getAllMonitors(env.DB);
      return Response.json({ count: monitors.length, monitors });
    }

    if (request.method === "POST" && url.pathname === "/monitors") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
      }

      const sourceType = body.source_type;
      const target = typeof body.target === "string" ? body.target.trim() : "";
      const rawKeywords = body.keywords;
      const keywords =
        typeof rawKeywords === "string" && rawKeywords.trim()
          ? rawKeywords.trim()
          : null;

      if (sourceType !== "hn" && sourceType !== "reddit") {
        return Response.json(
          { error: 'source_type must be "hn" or "reddit"' },
          { status: 400 },
        );
      }

      if (!target) {
        return Response.json({ error: "target is required" }, { status: 400 });
      }

      const monitor = await createMonitor(env.DB, {
        source_type: sourceType as SourceType,
        target,
        keywords,
      });

      return Response.json({ monitor }, { status: 201 });
    }

    const monitorId = parseMonitorId(url.pathname);
    if (monitorId !== null && request.method === "PATCH") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      let active: 0 | 1 | undefined;
      try {
        const text = await request.text();
        if (text.trim()) {
          const body = JSON.parse(text) as Record<string, unknown>;
          if (body.active === 1 || body.active === true) active = 1;
          else if (body.active === 0 || body.active === false) active = 0;
          else if (body.active !== undefined) {
            return Response.json(
              { error: "active must be 0, 1, or boolean" },
              { status: 400 },
            );
          }
        }
      } catch {
        return Response.json({ error: "Invalid JSON body" }, { status: 400 });
      }

      const monitor = await setMonitorActive(env.DB, monitorId, active);
      if (!monitor) {
        return Response.json({ error: "Monitor not found" }, { status: 404 });
      }

      return Response.json({ monitor });
    }

    if (monitorId !== null && request.method === "DELETE") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      const deleted = await deleteMonitor(env.DB, monitorId);
      if (!deleted) {
        return Response.json({ error: "Monitor not found" }, { status: 404 });
      }

      return Response.json({ deleted: true, id: monitorId });
    }

    if (request.method === "POST" && url.pathname === "/trigger-scrape") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      const summary = await runScrapeWorkflow(env);
      return Response.json(summary);
    }

    if (request.method === "POST" && url.pathname === "/trigger-digest") {
      if (!isAuthorized(request, env)) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }
      try {
        const result = await runDigestWorkflow(env);
        return Response.json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return Response.json({ sent: false, count: 0, error: message }, { status: 500 });
      }
    }

    return Response.json({ error: "Not found" }, { status: 404 });
  },

  async scheduled(
    event: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    ctx.waitUntil(
      (async () => {
        if (event.cron === CRON_DIGEST) {
          const result = await runDigestWorkflow(env);
          console.log(`Digest cron completed:`, JSON.stringify(result));
        } else if (event.cron === CRON_SCRAPE) {
          const summary = await runScrapeWorkflow(env);
          console.log(
            `Scrape cron completed: fetched=${summary.fetched} unseen=${summary.unseen} scored=${summary.scored} recorded=${summary.recorded} saved=${summary.saved} errors=${summary.errors.length}`,
          );
        } else {
          // Default fallback (e.g., manual local scheduled test) -> run Workflow A.
          const summary = await runScrapeWorkflow(env);
          console.log(
            `Fallback scrape cron ("${event.cron}") completed: fetched=${summary.fetched} unseen=${summary.unseen} scored=${summary.scored} recorded=${summary.recorded} saved=${summary.saved} errors=${summary.errors.length}`,
          );
        }
      })().catch((err) => {
        console.error(`Scheduled workflow failed for cron="${event.cron}":`, err);
      }),
    );
  },
} satisfies ExportedHandler<Env>;
