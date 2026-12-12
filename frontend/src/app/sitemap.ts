import type { MetadataRoute } from "next";
import { fetchPublicArticles, SITE_URL } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await fetchPublicArticles();
  const staticPages = [
    "",
    "/deals",
    "/leaderboard",
    "/category/gaming",
    "/category/tech",
    "/category/comics",
    "/category/anime",
    "/about",
    "/contact",
    "/privacy-policy",
    "/disclaimer",
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" || path === "/deals" ? "hourly" : "weekly",
    priority: path === "" ? 1.0 : 0.8,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${SITE_URL}/article/${a.slug}`,
    lastModified: a.publishedAtIso ? new Date(a.publishedAtIso) : new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  return [...staticEntries, ...articleEntries];
}
