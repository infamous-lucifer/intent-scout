import type { LeadRow } from "../db/queries";

export interface DigestResult {
  sent: boolean;
  count: number;
  email_id?: string;
}

export interface ResendConfig {
  apiKey: string;
  to: string;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const DIGEST_FROM = "IntentScout <onboarding@resend.dev>";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function scoreBadgeColor(score: number): string {
  if (score >= 9) return "#166534";
  if (score >= 8) return "#1d4ed8";
  return "#92400e";
}

function scoreBadgeBg(score: number): string {
  if (score >= 9) return "#dcfce7";
  if (score >= 8) return "#dbeafe";
  return "#fef3c7";
}

function buildDigestHtml(leads: LeadRow[]): string {
  const cards = leads
    .map((lead) => {
      const score = lead.intent_score;
      const badgeColor = scoreBadgeColor(score);
      const badgeBg = scoreBadgeBg(score);
      const reason = lead.reason?.trim() ?? "";
      const suggestedReply = lead.suggested_reply?.trim() ?? "";
      const sourceLabel = lead.source === "hn" ? "Hacker News" : "Reddit";

      return `
        <div style="border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin-bottom: 16px; background: #ffffff;">
          <div style="margin-bottom: 8px;">
            <span style="display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; color: ${badgeColor}; background: ${badgeBg}; margin-right: 8px;">
              Score ${score}/10
            </span>
            <span style="font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.04em;">
              ${escapeHtml(sourceLabel)}
            </span>
          </div>
          <h3 style="margin: 0 0 8px 0; font-size: 16px; line-height: 1.4;">
            <a href="${escapeHtml(lead.url)}" style="color: #111827; text-decoration: none;">
              ${escapeHtml(lead.title)}
            </a>
          </h3>
          ${
            reason
              ? `<p style="margin: 0 0 10px 0; font-size: 14px; color: #374151;"><strong>Why it's a lead:</strong> ${escapeHtml(reason)}</p>`
              : ""
          }
          ${
            suggestedReply
              ? `<div style="margin: 0; padding: 10px 12px; border-left: 3px solid #d1d5db; background: #f9fafb; font-size: 13px; color: #374151;">
                  <strong style="display: block; margin-bottom: 4px; color: #111827;">Suggested reply:</strong>
                  ${escapeHtml(suggestedReply)}
                </div>`
              : ""
          }
        </div>
      `;
    })
    .join("\n");

  return `
    <!DOCTYPE html>
    <html>
      <body style="margin: 0; padding: 24px; background: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #111827; line-height: 1.5;">
        <div style="max-width: 640px; margin: 0 auto;">
          <h1 style="margin: 0 0 4px 0; font-size: 22px;">IntentScout Daily Digest</h1>
          <p style="margin: 0 0 20px 0; font-size: 14px; color: #4b5563;">
            ${leads.length} high-intent lead${leads.length === 1 ? "" : "s"} found (score 7+).
          </p>
          ${cards}
          <p style="margin: 24px 0 0 0; font-size: 12px; color: #9ca3af; text-align: center;">
            Sent by IntentScout on Cloudflare Workers
          </p>
        </div>
      </body>
    </html>
  `;
}

export async function sendDigestEmail(
  leads: LeadRow[],
  config: ResendConfig,
): Promise<DigestResult> {
  if (leads.length === 0) {
    return { sent: false, count: 0 };
  }

  if (!config.apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  if (!config.to) {
    throw new Error("DIGEST_TO_EMAIL is not configured");
  }

  const subject = `IntentScout Digest: ${leads.length} high-intent lead${leads.length === 1 ? "" : "s"}`;

  const res = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: DIGEST_FROM,
      to: [config.to],
      subject,
      html: buildDigestHtml(leads),
    }),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errorBody}`);
  }

  const data = (await res.json()) as { id?: string };
  return {
    sent: true,
    count: leads.length,
    email_id: data.id,
  };
}
