import type { Citation, Run } from "../lib/schemas.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function uniqueCitations(citations: Citation[]): Citation[] {
  const seen = new Set<string>();
  const out = new Array<Citation>();
  for (const citation of citations) {
    const key = `${citation.url}:${citation.quote ?? ""}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(citation);
    }
  }
  return out;
}

export function renderCitationDrawer(run: Run): string {
  const citations = uniqueCitations(run.results.flatMap((row) => row.citations));
  if (citations.length === 0) {
    return `<aside class="drawer"><h2>Citations</h2><p class="muted">No citations yet.</p></aside>`;
  }

  return `<aside class="drawer"><h2>Citations</h2>${citations
    .map(
      (citation) => `<div class="citation">
        <a href="${escapeHtml(citation.url)}">${escapeHtml(citation.title || citation.url)}</a>
        ${citation.quote ? `<blockquote>${escapeHtml(citation.quote)}</blockquote>` : ""}
      </div>`,
    )
    .join("")}</aside>`;
}
