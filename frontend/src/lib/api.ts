import { Article, articles as fallbackArticles } from "@/data/articles";
import {
  defaultSaleEvents,
  GameDeal,
  gameDeals as fallbackDeals,
  SaleEvent,
} from "@/data/deals";
import { getStoredToken } from "@/lib/auth";
import { estimateReadTime } from "@/lib/sanitize";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://intensegaming.id";

export function normalizeApiArticle(raw: any): Article {
  const html = raw.content_html || raw.contentHtml || "<p></p>";
  const est = estimateReadTime(html);
  const dateSource = raw.published_at || raw.created_at;
  return {
    id: raw.id,
    slug: raw.slug,
    category: (raw.category || "GAMING").toUpperCase(),
    title: raw.title,
    excerpt: raw.excerpt || "",
    author: raw.author_name || raw.author || "Redaksi Intense",
    authorRole: raw.author_role || raw.authorRole || "Editorial Team",
    publishedAt: dateSource
      ? new Date(dateSource).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Baru saja",
    publishedAtIso: dateSource || new Date().toISOString(),
    readTime: est.label,
    image:
      raw.cover_image ||
      raw.image ||
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    editorScore:
      raw.editor_score !== null && raw.editor_score !== undefined
        ? Number(raw.editor_score)
        : raw.editorScore,
    communityScore: Number(raw.community_score ?? raw.communityScore ?? 0),
    communityVotes: Number(raw.community_votes ?? raw.communityVotes ?? 0),
    isHero: Boolean(raw.is_hero ?? raw.isHero),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    contentHtml: html,
    views: Number(raw.views || 0),
  };
}

export function normalizeApiDeal(raw: any): GameDeal {
  return {
    id: String(raw.id),
    store: raw.store || "Steam",
    title: raw.title,
    genre: raw.genre || "Game Deal",
    discount: raw.discount || "-50%",
    isFree: Boolean(raw.is_free ?? raw.isFree),
    originalPrice: raw.original_price || raw.originalPrice || "-",
    finalPrice: raw.final_price || raw.finalPrice || "Rp 0",
    validUntil: raw.valid_until || raw.validUntil || "Promo Aktif",
    endsAt: raw.ends_at || raw.endsAt,
    image:
      raw.image ||
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    storeUrl: raw.store_url || raw.storeUrl || "https://store.steampowered.com",
  };
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { token?: string | null; timeoutMs?: number } = {},
): Promise<T> {
  const { token, timeoutMs = 4500, headers, ...rest } = options;
  const authToken = token !== undefined ? token : getStoredToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(rest.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(headers || {}),
    },
    signal: options.signal || AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    let errMsg = `Request gagal (${res.status})`;
    try {
      const errJson = await res.json();
      errMsg = errJson.message || errMsg;
    } catch {
      // ignore
    }
    throw new Error(Array.isArray(errMsg) ? errMsg.join(", ") : errMsg);
  }

  return res.json() as Promise<T>;
}

export async function fetchPublicArticles(params?: {
  category?: string;
  tag?: string;
  q?: string;
  hero?: boolean;
}): Promise<Article[]> {
  try {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.tag) qs.set("tag", params.tag);
    if (params?.q) qs.set("q", params.q);
    if (params?.hero) qs.set("hero", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";

    const data = await apiFetch<any[]>(`/articles${suffix}`, {
      token: null,
      next: { revalidate: 60 },
    } as any);

    if (Array.isArray(data) && data.length > 0) {
      return data.map(normalizeApiArticle);
    }
  } catch {
    // Graceful fallback to local seed data when backend/Supabase is offline
  }

  let items = [...fallbackArticles];
  if (params?.category && params.category.toUpperCase() !== "ALL") {
    items = items.filter(
      (a) => a.category.toUpperCase() === params.category!.toUpperCase(),
    );
  }
  if (params?.hero) {
    items = items.filter((a) => a.isHero).slice(0, 4);
  }
  if (params?.tag) {
    const target = params.tag.toLowerCase();
    items = items.filter((a) =>
      a.tags.some((t) => t.toLowerCase() === target),
    );
  }
  if (params?.q) {
    const q = params.q.toLowerCase();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }
  return items;
}

export async function fetchPublicArticleBySlug(
  slug: string,
): Promise<Article | null> {
  try {
    const data = await apiFetch<any>(`/articles/${encodeURIComponent(slug)}`, {
      token: null,
      cache: "no-store",
    });
    if (data && data.slug) return normalizeApiArticle(data);
  } catch {
    // Fallback
  }
  return fallbackArticles.find((a) => a.slug === slug) || null;
}

export async function fetchRelatedArticles(slug: string): Promise<Article[]> {
  try {
    const data = await apiFetch<any[]>(
      `/articles/${encodeURIComponent(slug)}/related`,
      { token: null, next: { revalidate: 60 } } as any,
    );
    if (Array.isArray(data) && data.length > 0) {
      return data.map(normalizeApiArticle);
    }
  } catch {
    // Fallback tag matching across categories
  }

  const current = fallbackArticles.find((a) => a.slug === slug);
  const currentTags = (current?.tags || []).map((t) => t.toLowerCase());
  return fallbackArticles
    .filter((a) => a.slug !== slug)
    .map((a) => {
      const shared = a.tags.filter((t) =>
        currentTags.includes(t.toLowerCase()),
      ).length;
      const sameCat = current && a.category === current.category ? 0.5 : 0;
      return { a, score: shared * 2 + sameCat };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.a);
}

export async function fetchPublicDeals(): Promise<GameDeal[]> {
  try {
    const data = await apiFetch<any[]>("/deals", {
      token: null,
      next: { revalidate: 120 },
    } as any);
    if (Array.isArray(data) && data.length > 0) {
      return data.map(normalizeApiDeal);
    }
  } catch {
    // Fallback
  }
  return fallbackDeals;
}

export async function fetchSaleEvents(): Promise<SaleEvent[]> {
  try {
    const data = await apiFetch<any[]>("/deals/events", {
      token: null,
      next: { revalidate: 120 },
    } as any);
    if (Array.isArray(data) && data.length > 0) {
      return data.map((ev) => ({
        id: String(ev.id),
        title: ev.title,
        store: ev.store,
        endsAt: ev.ends_at,
        eventUrl: ev.event_url,
        badgeText: ev.badge_text || "SALE EVENT",
      }));
    }
  } catch {
    // Fallback
  }
  return defaultSaleEvents;
}
