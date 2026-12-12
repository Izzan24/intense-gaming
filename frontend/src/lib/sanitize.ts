/**
 * Sanitize article HTML for public rendering:
 * - Strips <script>, inline event handlers, and javascript: URLs
 * - Strips internal Google Docs-style <mark data-review-id="..."> wrappers so editorial comments never leak to public readers
 */
export function sanitizePublicHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  let html = rawHtml
    // Remove script/style/object/embed tags completely
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    // Strip inline JS event handlers
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // Neutralize javascript: URLs
    .replace(/href\s*=\s*(["'])\s*javascript:[^"']*\1/gi, 'href="#"')
    // Unwrap internal editorial review highlight <mark data-review-id="...">...</mark>
    .replace(/<mark\b[^>]*data-review-id[^>]*>([\s\S]*?)<\/mark>/gi, "$1");

  return html;
}

/**
 * Unwrap a specific review highlight <mark data-review-id="id">...</mark> inside the editor HTML when resolved.
 */
export function unwrapReviewHighlight(html: string, highlightId: string): string {
  if (!html || !highlightId) return html;
  const escaped = highlightId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(
    `<mark\\b[^>]*data-review-id=["']${escaped}["'][^>]*>([\\s\\S]*?)<\\/mark>`,
    "gi",
  );
  return html.replace(regex, "$1");
}

/**
 * Split HTML into [firstPart, secondPart] after the Nth closing </p> tag
 * so an in-article ad slot can be cleanly injected mid-article.
 */
export function splitHtmlForInArticleAd(
  html: string,
  afterParagraph = 2,
): [string, string] {
  if (!html) return ["", ""];
  const regex = /<\/p>/gi;
  let match: RegExpExecArray | null;
  let count = 0;

  while ((match = regex.exec(html)) !== null) {
    count++;
    if (count === afterParagraph) {
      const splitIdx = match.index + match[0].length;
      const before = html.slice(0, splitIdx);
      const after = html.slice(splitIdx);
      if (after.trim().length < 40) return [html, ""];
      return [before, after];
    }
  }
  return [html, ""];
}

export function estimateReadTime(html: string): { words: number; minutes: number; label: string } {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const words = text ? text.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { words, minutes, label: `${minutes} mnt baca` };
}
