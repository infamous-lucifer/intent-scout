import type { RawPost, SourceFetchResult } from "./types";

interface HNAlgoliaHit {
  objectID?: string;
  title?: string | null;
  story_title?: string | null;
  story_text?: string | null;
  url?: string | null;
  story_url?: string | null;
  created_at?: string;
  created_at_i?: number;
}

interface HNAlgoliaResponse {
  hits?: HNAlgoliaHit[];
}

const MAX_SNIPPET_LENGTH = 500;

function decodeHtmlEntities(input: string): string {
  return input
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&#x27;", "'")
    .replaceAll("&#x2F;", "/")
    .replaceAll("&#x2f;", "/")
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

function cleanPlainText(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchHackerNews(target: string): Promise<SourceFetchResult> {
  const endpoint = `https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(target)}&tags=story&hitsPerPage=15`;

  try {
    const res = await fetch(endpoint, {
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      const message = `HN Algolia fetch failed (${res.status}) for "${target}"`;
      console.warn(message);
      return { posts: [], error: message };
    }

    const data = (await res.json()) as HNAlgoliaResponse;
    const hits = data.hits ?? [];
    const posts: RawPost[] = [];

    for (const hit of hits) {
      const id = hit.objectID?.trim();
      const title = cleanPlainText(hit.title ?? hit.story_title ?? "");
      if (!id || !title) continue;

      const url =
        hit.url?.trim() ||
        hit.story_url?.trim() ||
        `https://news.ycombinator.com/item?id=${encodeURIComponent(id)}`;
      const snippet = hit.story_text
        ? cleanPlainText(hit.story_text).slice(0, MAX_SNIPPET_LENGTH)
        : "";
      const created_at =
        hit.created_at ??
        (typeof hit.created_at_i === "number"
          ? new Date(hit.created_at_i * 1000).toISOString()
          : new Date().toISOString());

      posts.push({
        external_id: `hn:${id}`,
        source: "hn",
        title,
        url,
        snippet,
        created_at,
      });
    }

    return { posts };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    const message = `HN Algolia error for "${target}": ${detail}`;
    console.warn(message);
    return { posts: [], error: message };
  }
}
