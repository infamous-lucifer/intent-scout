import type { MonitorRow, RawPost, SourceType } from "../sources/types";

export interface LeadRow {
  id: number;
  external_id: string;
  source: string;
  title: string;
  url: string;
  snippet: string | null;
  intent_score: number;
  reason: string | null;
  suggested_reply: string | null;
  notified: number;
  created_at: string;
}

export interface ScoredLeadInput {
  external_id: string;
  source: string;
  title: string;
  url: string;
  snippet: string;
  intent_score: number;
  reason: string;
  suggested_reply: string;
}

export interface NewMonitorInput {
  source_type: SourceType;
  target: string;
  keywords: string | null;
}

const MAX_MONITORS_PER_RUN = 5;
const IN_QUERY_CHUNK_SIZE = 50;

export async function getActiveMonitors(
  db: D1Database,
  limit = MAX_MONITORS_PER_RUN,
): Promise<MonitorRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, source_type, target, keywords, active
       FROM monitors
       WHERE active = 1
       ORDER BY id ASC
       LIMIT ?`,
    )
    .bind(limit)
    .all<MonitorRow>();

  return results ?? [];
}

export async function getAllMonitors(db: D1Database): Promise<MonitorRow[]> {
  const { results } = await db
    .prepare(
      `SELECT id, source_type, target, keywords, active
       FROM monitors
       ORDER BY id ASC`,
    )
    .all<MonitorRow>();

  return results ?? [];
}

export async function createMonitor(
  db: D1Database,
  input: NewMonitorInput,
): Promise<MonitorRow> {
  const row = await db
    .prepare(
      `INSERT INTO monitors (source_type, target, keywords, active)
       VALUES (?, ?, ?, 1)
       RETURNING id, source_type, target, keywords, active`,
    )
    .bind(input.source_type, input.target, input.keywords)
    .first<MonitorRow>();

  if (!row) {
    throw new Error("Failed to create monitor");
  }
  return row;
}

export async function setMonitorActive(
  db: D1Database,
  id: number,
  active?: 0 | 1,
): Promise<MonitorRow | null> {
  if (active === 0 || active === 1) {
    return db
      .prepare(
        `UPDATE monitors
         SET active = ?
         WHERE id = ?
         RETURNING id, source_type, target, keywords, active`,
      )
      .bind(active, id)
      .first<MonitorRow>();
  }

  return db
    .prepare(
      `UPDATE monitors
       SET active = CASE WHEN active = 1 THEN 0 ELSE 1 END
       WHERE id = ?
       RETURNING id, source_type, target, keywords, active`,
    )
    .bind(id)
    .first<MonitorRow>();
}

export async function deleteMonitor(db: D1Database, id: number): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM monitors WHERE id = ?`)
    .bind(id)
    .run();

  return (result.meta.changes ?? 0) > 0;
}

export async function filterUnseenPosts(
  db: D1Database,
  posts: RawPost[],
): Promise<RawPost[]> {
  if (posts.length === 0) {
    return [];
  }

  // First deduplicate within the current batch by external_id.
  const uniqueById = new Map<string, RawPost>();
  for (const post of posts) {
    if (!uniqueById.has(post.external_id)) {
      uniqueById.set(post.external_id, post);
    }
  }

  const uniquePosts = Array.from(uniqueById.values());
  const existingIds = new Set<string>();

  for (let i = 0; i < uniquePosts.length; i += IN_QUERY_CHUNK_SIZE) {
    const chunk = uniquePosts.slice(i, i + IN_QUERY_CHUNK_SIZE);
    const placeholders = chunk.map(() => "?").join(", ");
    const ids = chunk.map((p) => p.external_id);

    const { results } = await db
      .prepare(`SELECT external_id FROM leads WHERE external_id IN (${placeholders})`)
      .bind(...ids)
      .all<{ external_id: string }>();

    for (const row of results ?? []) {
      existingIds.add(row.external_id);
    }
  }

  return uniquePosts.filter((post) => !existingIds.has(post.external_id));
}

/**
 * Inserts ALL scored posts into `leads` (regardless of score) so low-scoring
 * posts are marked as seen and never re-scored on future runs.
 * Uses INSERT OR IGNORE so duplicate external_ids never crash.
 */
export async function insertLeads(
  db: D1Database,
  scoredLeads: ScoredLeadInput[],
): Promise<ScoredLeadInput[]> {
  if (scoredLeads.length === 0) {
    return [];
  }

  const statements = scoredLeads.map((lead) =>
    db
      .prepare(
        `INSERT OR IGNORE INTO leads
          (external_id, source, title, url, snippet, intent_score, reason, suggested_reply)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        lead.external_id,
        lead.source,
        lead.title,
        lead.url,
        lead.snippet,
        lead.intent_score,
        lead.reason,
        lead.suggested_reply,
      ),
  );

  const results = await db.batch(statements);
  const inserted: ScoredLeadInput[] = [];

  for (let i = 0; i < results.length; i++) {
    if ((results[i].meta.changes ?? 0) > 0) {
      inserted.push(scoredLeads[i]);
    }
  }

  return inserted;
}

export async function getRecentLeads(
  db: D1Database,
  limit = 50,
): Promise<LeadRow[]> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 100);
  const { results } = await db
    .prepare(
      `SELECT id, external_id, source, title, url, snippet, intent_score, reason, suggested_reply, notified, created_at
       FROM leads
       WHERE intent_score >= 7
       ORDER BY created_at DESC, id DESC
       LIMIT ?`,
    )
    .bind(safeLimit)
    .all<LeadRow>();

  return results ?? [];
}

export async function getUnnotifiedHighIntentLeads(
  db: D1Database,
  limit = 20,
): Promise<LeadRow[]> {
  const safeLimit = Math.min(Math.max(1, Math.floor(limit)), 100);
  const { results } = await db
    .prepare(
      `SELECT id, external_id, source, title, url, snippet, intent_score, reason, suggested_reply, notified, created_at
       FROM leads
       WHERE notified = 0 AND intent_score >= 7
       ORDER BY intent_score DESC, id DESC
       LIMIT ?`,
    )
    .bind(safeLimit)
    .all<LeadRow>();

  return results ?? [];
}

export async function markLeadsNotified(
  db: D1Database,
  ids: number[],
): Promise<void> {
  if (ids.length === 0) {
    return;
  }

  const statements = ids.map((id) =>
    db.prepare(`UPDATE leads SET notified = 1 WHERE id = ?`).bind(id),
  );

  await db.batch(statements);
}
