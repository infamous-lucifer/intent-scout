import type { RawPost, SourceFetchResult } from "./types";

const REDDIT_USER_AGENT = "web:intent-scout:v0.1.0 (by /u/intentscout_bot)";
const LOOKBACK_MS = 24 * 60 * 60 * 1000;
const MAX_SNIPPET_LENGTH = 500;

function decodeHtmlEntities(input: string): string {
  return input
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&nbsp;", " ")
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _match;
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_match, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _match;
    })
    .replaceAll("&amp;", "&");
}

function stripHtmlTags(input: string): string {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagContent(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = xml.match(regex);
  return match ? match[1].trim() : "";
}

function extractLinkHref(xml: string): string {
  const match = xml.match(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i);
  return match ? decodeHtmlEntities(match[1].trim()) : "";
}

function parseKeywords(keywords?: string | null): string[] {
  if (!keywords) return [];
  return keywords
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
}

function matchesKeywords(text: string, keywords: string[]): boolean {
  if (keywords.length === 0) return true;
  const haystack = text.toLowerCase();
  return keywords.some((kw) => haystack.includes(kw));
}

function parseRedditRss(
  xml: string,
  target: string,
  keywords: string[],
  nowMs: number,
): RawPost[] {
  const entryRegex = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
  const posts: RawPost[] = [];
  const cutoffMs = nowMs - LOOKBACK_MS;

  for (const match of xml.matchAll(entryRegex)) {
    const entry = match[1];
    const id = decodeHtmlEntities(extractTagContent(entry, "id"));
    const title = stripHtmlTags(decodeHtmlEntities(extractTagContent(entry, "title")));
    const url = extractLinkHref(entry);
    const updated =
      decodeHtmlEntities(extractTagContent(entry, "updated")) ||
      decodeHtmlEntities(extractTagContent(entry, "published"));

    if (!id || !title || !url) continue;

    const updatedMs = updated ? Date.parse(updated) : NaN;
    if (Number.isFinite(updatedMs) && updatedMs < cutoffMs) {
      continue;
    }

    const rawContent =
      extractTagContent(entry, "content") || extractTagContent(entry, "summary");
    // Reddit RSS content is HTML-escaped inside the XML tag, so decode before stripping tags.
    const plainText = stripHtmlTags(decodeHtmlEntities(decodeHtmlEntities(rawContent)));
    const snippet = plainText.slice(0, MAX_SNIPPET_LENGTH);

    if (!matchesKeywords(`${title} ${snippet}`, keywords)) {
      continue;
    }

    posts.push({
      external_id: id.startsWith("reddit:") ? id : `reddit:${target}:${id}`,
      source: "reddit",
      title,
      url,
      snippet,
      created_at: Number.isFinite(updatedMs)
        ? new Date(updatedMs).toISOString()
        : new Date(nowMs).toISOString(),
    });
  }

  return posts;
}

export async function fetchRedditRss(
  target: string,
  keywordsCsv?: string | null,
): Promise<SourceFetchResult> {
  const endpoint = `https://www.reddit.com/r/${encodeURIComponent(target)}/new/.rss`;

  try {
    const res = await fetch(endpoint, {
      headers: {
        "User-Agent": REDDIT_USER_AGENT,
        Accept: "application/atom+xml, application/xml",
      },
    });

    if (res.status === 403 || res.status === 429) {
      const message = `Reddit RSS returned ${res.status} for r/${target}`;
      console.warn(message);
      return { posts: [], error: message };
    }

    if (!res.ok) {
      const message = `Reddit RSS fetch failed (${res.status}) for r/${target}`;
      console.warn(message);
      return { posts: [], error: message };
    }

    const xml = await res.text();
    const keywords = parseKeywords(keywordsCsv);
    const posts = parseRedditRss(xml, target, keywords, Date.now());
    return { posts };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const message = `Reddit RSS error for r/${target}: ${detail}`;
    console.warn(message);
    return { posts: [], error: message };
  }
}
