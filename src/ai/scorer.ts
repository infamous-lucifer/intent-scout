import type { RawPost } from "../sources/types";

export interface IntentScore {
  external_id: string;
  intent_score: number;
  reason: string;
  suggested_reply: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";
const MAX_BATCH_SIZE = 15;

function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function clampScore(value: number): number {
  return Math.min(10, Math.max(1, Math.round(value)));
}

/**
 * Scores up to 15 unseen posts in ONE batched Gemini API request.
 * Returns validated strict JSON intent scores.
 */
export async function scorePostsWithGemini(
  posts: RawPost[],
  apiKey: string,
): Promise<IntentScore[]> {
  const batch = posts.slice(0, MAX_BATCH_SIZE);
  if (batch.length === 0) {
    return [];
  }

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const inputPayload = batch.map((post) => ({
    external_id: post.external_id,
    source: post.source,
    title: post.title,
    snippet: post.snippet.slice(0, 400),
  }));

  const prompt = [
    "You are a buying-intent analyst for a B2B SaaS founder.",
    "Evaluate each post and return a strict JSON array with one object per post.",
    "",
    "Scoring rubric (intent_score integer from 1 to 10):",
    "- 8 to 10: Actively asking for a tool, service, or recommendation, or complaining about a paid competitor.",
    "- 4 to 7: General discussion of a real pain point or workflow challenge.",
    "- 1 to 3: News, announcements, memes, self-promotion, or unrelated topics.",
    "",
    "Required JSON object fields:",
    '- "external_id": string (exact match from input)',
    '- "intent_score": integer between 1 and 10',
    '- "reason": concise 1-sentence explanation of why this is or is not a lead',
    '- "suggested_reply": Draft suggested_reply as a genuinely helpful, peer-to-peer comment that answers their question directly without mentioning any fake product or sounding promotional (empty string if score < 7)',
    "",
    "Posts to score:",
    JSON.stringify(inputPayload),
  ].join("\n");

  const res = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errorBody}`);
  }

  const data = (await res.json()) as GeminiResponse;
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Gemini API returned an empty response");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFences(rawText));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to parse Gemini JSON response: ${message}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error("Gemini API response was not a JSON array");
  }

  const validIds = new Set(batch.map((p) => p.external_id));
  const seenIds = new Set<string>();
  const validated: IntentScore[] = [];

  for (const item of parsed) {
    if (!item || typeof item !== "object") continue;
    const candidate = item as Record<string, unknown>;

    const external_id = candidate.external_id;
    const intent_score = candidate.intent_score;
    const reason = candidate.reason;
    const suggested_reply = candidate.suggested_reply;

    if (
      typeof external_id !== "string" ||
      !validIds.has(external_id) ||
      seenIds.has(external_id) ||
      typeof intent_score !== "number" ||
      !Number.isFinite(intent_score) ||
      typeof reason !== "string" ||
      typeof suggested_reply !== "string"
    ) {
      continue;
    }

    seenIds.add(external_id);
    validated.push({
      external_id,
      intent_score: clampScore(intent_score),
      reason: reason.trim(),
      suggested_reply: suggested_reply.trim(),
    });
  }

  return validated;
}
