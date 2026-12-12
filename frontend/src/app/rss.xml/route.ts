import { fetchPublicArticles, SITE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const articles = await fetchPublicArticles();

  const itemsXml = articles
    .slice(0, 25)
    .map((a) => {
      const link = `${SITE_URL}/article/${a.slug}`;
      const pubDate = a.publishedAtIso
        ? new Date(a.publishedAtIso).toUTCString()
        : new Date().toUTCString();
      return `
    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description>${escapeXml(a.excerpt)}</description>
      <category>${escapeXml(a.category)}</category>
      <pubDate>${pubDate}</pubDate>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Intense Gaming — Berita Game, Tech, Comics &amp; Anime</title>
    <link>${SITE_URL}</link>
    <description>Portal media independen gaming, hardware PC, komik, anime, dan promo game harian.</description>
    <language>id</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=600, stale-while-revalidate",
    },
  });
}
