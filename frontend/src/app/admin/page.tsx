"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PenLine,
  Files,
  Highlighter,
  CalendarDays,
  Users,
  Settings2,
  Eye,
  Pencil,
  Trash2,
  Star,
  Upload,
  X,
  CheckCircle2,
  Save,
  Send,
  LogOut,
  ExternalLink,
  Menu,
  ShieldAlert,
  Clock,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import RichTextEditor from "@/components/RichTextEditor";
import AnalyticsSection, {
  AnalyticsSummary,
} from "@/components/admin/AnalyticsSection";
import GoogleDocsReviewWorkspace from "@/components/admin/GoogleDocsReviewWorkspace";
import ContentCalendar from "@/components/admin/ContentCalendar";
import UserManagementPanel from "@/components/admin/UserManagementPanel";
import OperationsPanel from "@/components/admin/OperationsPanel";
import ArticleContentRenderer from "@/components/ArticleContentRenderer";
import { apiFetch } from "@/lib/api";
import {
  canCreateArticle,
  clearAuthSession,
  getRoleLabel,
  getStoredUser,
  IntenseUser,
  isEditorOrAdmin,
  isSuperAdmin,
} from "@/lib/auth";
import { estimateReadTime } from "@/lib/sanitize";
import { articles as seedArticles } from "@/data/articles";

type ArticleStatus =
  | "Published"
  | "Scheduled"
  | "Pending Review"
  | "Needs Revision"
  | "Draft";

interface CmsArticle {
  id: string | number;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  category: string;
  author: string;
  status: ArticleStatus;
  revisionNote?: string | null;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  views: number;
  coverImage: string;
  isHero: boolean;
  editorScore?: number;
  tags: string[];
}

type AdminSection =
  | "dashboard"
  | "editor"
  | "articles"
  | "review"
  | "calendar"
  | "users"
  | "operations";

function normalizeCmsRow(raw: any): CmsArticle {
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt || "",
    contentHtml: raw.content_html || raw.contentHtml || "<p></p>",
    category: (raw.category || "GAMING").toUpperCase(),
    author: raw.author_name || raw.author || "Redaksi Intense",
    status: (raw.status || "Draft") as ArticleStatus,
    revisionNote: raw.revision_note || null,
    scheduledAt: raw.scheduled_at || null,
    publishedAt: raw.published_at || null,
    createdAt: raw.created_at || new Date().toISOString(),
    views: Number(raw.views || 0),
    coverImage:
      raw.cover_image ||
      raw.image ||
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    isHero: Boolean(raw.is_hero ?? raw.isHero),
    editorScore:
      raw.editor_score !== null && raw.editor_score !== undefined
        ? Number(raw.editor_score)
        : raw.editorScore,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
  };
}

const SEED_CMS: CmsArticle[] = seedArticles.map((a, i) => ({
  id: a.id || i + 1,
  slug: a.slug,
  title: a.title,
  excerpt: a.excerpt,
  contentHtml: a.contentHtml,
  category: a.category,
  author: a.author,
  status: i === 3 ? "Pending Review" : i === 4 ? "Draft" : "Published",
  scheduledAt:
    i === 3 ? new Date(Date.now() + 86400000).toISOString() : null,
  publishedAt: a.publishedAtIso || new Date().toISOString(),
  createdAt: a.publishedAtIso || new Date().toISOString(),
  views: 12000 - i * 1750,
  coverImage: a.image,
  isHero: Boolean(a.isHero),
  editorScore: a.editorScore,
  tags: a.tags,
}));

function buildFallbackAnalytics(items: CmsArticle[]): AnalyticsSummary {
  const totalViews = items.reduce((s, a) => s + a.views, 0);
  const publishedCount = items.filter((a) => a.status === "Published").length;
  const pendingReviewCount = items.filter(
    (a) => a.status === "Pending Review",
  ).length;
  const draftCount = items.filter((a) => a.status === "Draft").length;
  const scheduledCount = items.filter((a) => a.status === "Scheduled").length;

  const dailySeries = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date(Date.now() - (13 - idx) * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      date: d,
      views: 1800 + ((idx * 437) % 1400),
      completions: 1100 + ((idx * 251) % 900),
      avgReadSec: 195 + ((idx * 17) % 55),
    };
  });

  const catMap = new Map<
    string,
    { category: string; views: number; articles: number }
  >();
  for (const a of items) {
    const prev = catMap.get(a.category) || {
      category: a.category,
      views: 0,
      articles: 0,
    };
    prev.views += a.views || 500;
    prev.articles += 1;
    catMap.set(a.category, prev);
  }

  const authorMap = new Map<
    string,
    { author: string; articles: number; published: number; views: number }
  >();
  for (const a of items) {
    const prev = authorMap.get(a.author) || {
      author: a.author,
      articles: 0,
      published: 0,
      views: 0,
    };
    prev.articles += 1;
    if (a.status === "Published") prev.published += 1;
    prev.views += a.views;
    authorMap.set(a.author, prev);
  }

  return {
    kpis: {
      totalViews,
      publishedCount,
      pendingReviewCount,
      draftCount,
      scheduledCount,
      totalUsers: 450,
      avgReadSeconds: 218,
      completionRate: 78,
    },
    dailySeries,
    categoryBreakdown: Array.from(catMap.values()),
    topArticles: [...items]
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
      .map((a) => ({
        slug: a.slug,
        title: a.title,
        category: a.category,
        views: a.views,
        avgReadSeconds: 215,
      })),
    topAuthors: Array.from(authorMap.values()).sort(
      (a, b) => b.views - a.views,
    ),
  };
}

export default function AdminStudioPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<IntenseUser | null>(null);
  const [section, setSection] = useState<AdminSection>("dashboard");
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);

  const [articles, setArticles] = useState<CmsArticle[]>(SEED_CMS);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(() =>
    buildFallbackAnalytics(SEED_CMS),
  );
  const [statusFilter, setStatusFilter] = useState<string>("SEMUA");
  const [notice, setNotice] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  // Selected article for Editing or Review Mode
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [reviewTargetId, setReviewTargetId] = useState<string | number | null>(
    null,
  );

  // Article Editor form fields
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverImage, setCoverImage] = useState("");
  const [coverLabel, setCoverLabel] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("GAMING");
  const [scheduledAt, setScheduledAt] = useState("");
  const [editorScore, setEditorScore] = useState("");
  const [pinToHero, setPinToHero] = useState(false);
  const [tags, setTags] = useState("Gaming, Review, PC");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [bodyHtml, setBodyHtml] = useState(
    "<p>Tulis paragraf pembuka berita atau ulasan di sini...</p><h2>Subjudul Pembahasan</h2><p>Gunakan toolbar di atas untuk menambahkan tabel, kutipan, blok spoiler, atau mengunggah gambar WebP dan video.</p>",
  );
  const [saving, setSaving] = useState(false);

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  useEffect(() => {
    setMounted(true);
    const stored = getStoredUser();
    setUser(stored);

    if (stored && canCreateArticle(stored)) {
      apiFetch<any[]>("/articles/cms/list")
        .then((rows) => {
          if (Array.isArray(rows) && rows.length > 0) {
            const normalized = rows.map(normalizeCmsRow);
            setArticles(normalized);
            setAnalytics(buildFallbackAnalytics(normalized));
          }
        })
        .catch(() => {});

      apiFetch<AnalyticsSummary>("/analytics/summary?days=14")
        .then((summary) => {
          if (summary && summary.kpis) setAnalytics(summary);
        })
        .catch(() => {});
    }
  }, []);

  // Auto-save working draft locally every 4 seconds when composing new article
  useEffect(() => {
    if (!mounted || editingId || !title.trim()) return;
    const t = setTimeout(() => {
      localStorage.setItem(
        "ig_cms_autosave_draft",
        JSON.stringify({
          title,
          slug,
          excerpt,
          category,
          tags,
          bodyHtml,
          coverImage,
        }),
      );
    }, 3000);
    return () => clearTimeout(t);
  }, [mounted, editingId, title, slug, excerpt, category, tags, bodyHtml, coverImage]);

  const readMetrics = useMemo(() => estimateReadTime(bodyHtml), [bodyHtml]);

  const resetEditorForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setCategory("GAMING");
    setScheduledAt("");
    setEditorScore("");
    setPinToHero(false);
    setTags("Gaming, Review, PC");
    setSeoTitle("");
    setSeoDescription("");
    setCoverImage("");
    setCoverLabel("");
    setBodyHtml(
      "<p>Tulis paragraf pembuka berita atau ulasan di sini...</p><h2>Subjudul Pembahasan</h2><p>Lanjutkan pembahasan dengan data dan media pendukung.</p>",
    );
  };

  const openEditorForArticle = (art: CmsArticle) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSlug(art.slug);
    setExcerpt(art.excerpt);
    setCategory(art.category);
    setScheduledAt(
      art.scheduledAt ? new Date(art.scheduledAt).toISOString().slice(0, 16) : "",
    );
    setEditorScore(art.editorScore ? String(art.editorScore) : "");
    setPinToHero(art.isHero);
    setTags(art.tags.join(", "));
    setCoverImage(art.coverImage);
    setCoverLabel("Sampul saat ini");
    setBodyHtml(art.contentHtml);
    setSection("editor");
    setSidebarMobileOpen(false);
  };

  const openReviewForArticle = (art: CmsArticle) => {
    setReviewTargetId(art.id);
    setSection("review");
    setSidebarMobileOpen(false);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverLabel("Mengoptimasi ke WebP CDN...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiFetch<{ url: string; savedPercent?: number }>(
        "/media/upload",
        { method: "POST", body: fd, timeoutMs: 15000 },
      );
      setCoverImage(res.url);
      setCoverLabel(
        res.savedPercent
          ? `${file.name} (WebP CDN • hemat ${res.savedPercent}%)`
          : file.name,
      );
    } catch {
      setCoverImage(URL.createObjectURL(file));
      setCoverLabel(`${file.name} (Preview lokal)`);
    }
  };

  const handleSaveWithStatus = async (targetStatus: ArticleStatus) => {
    if (!title.trim()) {
      showToast("Judul artikel wajib diisi sebelum menyimpan.");
      return;
    }
    if (targetStatus === "Scheduled" && !scheduledAt) {
      showToast("Pilih tanggal & jam tayang untuk status Scheduled.");
      return;
    }

    setSaving(true);
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: title.trim(),
      slug:
        slug.trim() ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .trim()
          .replace(/\s+/g, "-"),
      excerpt:
        excerpt.trim() ||
        "Simak ulasan lengkap dan informasi terbaru di Intense Gaming.",
      content_html: bodyHtml,
      cover_image:
        coverImage ||
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
      category,
      status: targetStatus,
      scheduled_at:
        targetStatus === "Scheduled" && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null,
      editor_score: editorScore ? parseFloat(editorScore) : null,
      is_hero: isEditorOrAdmin(user) ? pinToHero : false,
      tags: parsedTags,
      seo_title: seoTitle.trim() || null,
      seo_description: seoDescription.trim() || null,
    };

    try {
      let saved: CmsArticle;
      if (editingId) {
        const res = await apiFetch<any>(`/articles/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        saved = normalizeCmsRow(res);
        setArticles((prev) =>
          prev.map((a) => (a.id === editingId ? saved : a)),
        );
      } else {
        const res = await apiFetch<any>("/articles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        saved = normalizeCmsRow(res);
        setArticles((prev) => [saved, ...prev]);
      }
      localStorage.removeItem("ig_cms_autosave_draft");
      showToast(`Artikel disimpan dengan status "${targetStatus}"!`);
      resetEditorForm();
      setSection("articles");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (
        msg.includes("Failed to fetch") ||
        msg.includes("aborted") ||
        msg.includes("NetworkError")
      ) {
        const localSaved: CmsArticle = {
          id: editingId || Date.now(),
          slug: payload.slug,
          title: payload.title,
          excerpt: payload.excerpt,
          contentHtml: payload.content_html,
          category: payload.category,
          author: user?.username || "Author",
          status: targetStatus,
          scheduledAt: payload.scheduled_at,
          publishedAt:
            targetStatus === "Published" ? new Date().toISOString() : null,
          createdAt: new Date().toISOString(),
          views: editingId
            ? articles.find((a) => a.id === editingId)?.views || 0
            : 0,
          coverImage: payload.cover_image,
          isHero: payload.is_hero,
          editorScore: payload.editor_score ?? undefined,
          tags: parsedTags,
        };
        setArticles((prev) =>
          editingId
            ? prev.map((a) => (a.id === editingId ? localSaved : a))
            : [localSaved, ...prev],
        );
        showToast(
          `Artikel disimpan lokal (${targetStatus}). Hubungkan backend untuk sinkronisasi database.`,
        );
        resetEditorForm();
        setSection("articles");
      } else {
        showToast(msg || "Gagal menyimpan artikel.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArticle = async (art: CmsArticle) => {
    if (art.status === "Published" && !isSuperAdmin(user)) {
      showToast("Hanya Super Admin yang dapat menghapus artikel yang sudah Published.");
      return;
    }
    if (
      !window.confirm(
        `Hapus artikel "${art.title}" secara permanen? Tindakan ini tidak dapat dibatalkan.`,
      )
    ) {
      return;
    }
    try {
      await apiFetch(`/articles/${art.id}`, { method: "DELETE" });
    } catch {
      // ignore if seed item
    }
    setArticles((prev) => prev.filter((a) => a.id !== art.id));
    showToast(`Artikel "${art.title}" berhasil dihapus.`);
  };

  const handleToggleHero = async (art: CmsArticle) => {
    if (!isEditorOrAdmin(user)) {
      showToast("Hanya Editor atau Super Admin yang dapat mengatur Hero Carousel.");
      return;
    }
    const nextHero = !art.isHero;
    const heroCount = articles.filter((a) => a.isHero).length;
    if (nextHero && heroCount >= 4) {
      showToast("Maksimal 4 artikel aktif di Hero Carousel.");
      return;
    }

    try {
      await apiFetch(`/articles/${art.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_hero: nextHero }),
      });
    } catch {
      // fallback
    }

    setArticles((prev) =>
      prev.map((a) => (a.id === art.id ? { ...a, isHero: nextHero } : a)),
    );
    showToast(
      nextHero
        ? `"${art.title}" disematkan ke Hero Carousel!`
        : `"${art.title}" dilepas dari Hero Carousel.`,
    );
  };

  if (!mounted) return null;

  // Strict RBAC Gate
  if (!user || !canCreateArticle(user)) {
    return (
      <div className="min-h-screen bg-[#071019] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#132538] border border-slate-800 rounded-2xl p-8 text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-[#D4AF37] mx-auto" />
          <h1 className="text-2xl font-black text-white">
            Akses Dibatasi untuk Tim Redaksi
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Halaman Editorial Studio hanya dapat diakses oleh akun dengan role{" "}
            <strong className="text-[#FDE047]">Author</strong>,{" "}
            <strong className="text-[#FDE047]">Editor</strong>, atau{" "}
            <strong className="text-[#FDE047]">Super Admin</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-5 py-2.5 rounded-xl"
            >
              Masuk Akun Staf
            </Link>
            <Link
              href="/"
              className="bg-[#0A1622] text-slate-300 border border-slate-700 text-xs font-bold px-5 py-2.5 rounded-xl"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusBadgeStyle: Record<string, string> = {
    Published: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
    Scheduled: "bg-sky-500/15 text-sky-400 border-sky-500/40",
    "Pending Review": "bg-amber-500/15 text-amber-300 border-amber-500/40",
    "Needs Revision": "bg-rose-500/15 text-rose-300 border-rose-500/40",
    Draft: "bg-slate-700/40 text-slate-300 border-slate-600",
  };

  const filteredArticles = articles.filter(
    (a) => statusFilter === "SEMUA" || a.status === statusFilter,
  );

  const activeReviewArticle =
    articles.find((a) => a.id === reviewTargetId) ||
    articles.find((a) => a.status === "Pending Review") ||
    articles[0];

  const menuItems: {
    id: AdminSection;
    label: string;
    icon: any;
    visible: boolean;
  }[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      visible: true,
    },
    { id: "editor", label: "Tulis Artikel", icon: PenLine, visible: true },
    { id: "articles", label: "Daftar Artikel", icon: Files, visible: true },
    {
      id: "review",
      label: "Mode Review (Docs)",
      icon: Highlighter,
      visible: true,
    },
    {
      id: "calendar",
      label: "Kalender Konten",
      icon: CalendarDays,
      visible: true,
    },
    {
      id: "users",
      label: "Manajemen User",
      icon: Users,
      visible: isSuperAdmin(user),
    },
    {
      id: "operations",
      label: "Deals & Moderasi",
      icon: Settings2,
      visible: isEditorOrAdmin(user),
    },
  ];

  return (
    <div className="min-h-screen bg-[#071019] text-slate-100 flex">
      {/* Left Sidebar (matching mockup) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0A1622] border-r border-slate-800/90 flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-800/90 flex items-center justify-between">
            <Link href="/" className="flex items-center">
              <BrandLogo className="h-9" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4">
            <p className="px-3 mb-2.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
              Menu Utama
            </p>
            <nav className="space-y-1">
              {menuItems
                .filter((m) => m.visible)
                .map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === "editor" && section !== "editor") {
                          resetEditorForm();
                        }
                        setSection(item.id);
                        setSidebarMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#D4AF37]/15 text-[#FDE047] border border-[#D4AF37]/40"
                          : "text-slate-400 hover:text-white hover:bg-[#132538]/70 border border-transparent"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          active ? "text-[#FDE047]" : "text-slate-400"
                        }`}
                      />
                      {item.label}
                    </button>
                  );
                })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800/90 space-y-2">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#132538] hover:border-[#D4AF37] border border-slate-800 text-xs font-bold text-slate-200"
          >
            <span>Lihat Portal Publik</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
          </Link>
          <button
            type="button"
            onClick={() => {
              clearAuthSession();
              router.push("/");
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Studio Bar */}
        <header className="h-16 bg-[#0A1622]/90 backdrop-blur border-b border-slate-800/90 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#132538] border border-slate-700 text-slate-200 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-bold text-slate-400 hidden sm:inline">
              Intense Gaming Editorial Studio
            </span>
          </div>

          <div className="flex items-center gap-3">
            {notice && (
              <div className="hidden md:inline-flex items-center gap-1.5 bg-emerald-500 text-[#0A1622] text-xs font-extrabold px-3.5 py-1.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {notice}
              </div>
            )}

            <span className="bg-[#132538] border border-slate-700 text-slate-200 text-xs font-bold px-3 py-1.5 rounded-lg">
              Role: <strong className="text-[#FDE047]">{getRoleLabel(user.role)}</strong>
            </span>
            <Link
              href="/profile"
              title={user.username}
              className="w-9 h-9 rounded-full bg-[#132538] border-2 border-[#D4AF37] text-[#FDE047] text-xs font-black flex items-center justify-center"
            >
              {user.username.slice(0, 2).toUpperCase()}
            </Link>
          </div>
        </header>

        {notice && (
          <div className="md:hidden mx-4 mt-4 flex items-center gap-1.5 bg-emerald-500 text-[#0A1622] text-xs font-extrabold px-3.5 py-2 rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {notice}
          </div>
        )}

        {/* Workspace Area */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* SECTION: DASHBOARD OVERVIEW */}
          {section === "dashboard" && (
            <>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Dashboard Overview
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Ringkasan performa publikasi, distribusi kanal, dan antrean redaksi Intense Gaming.
                </p>
              </div>

              <AnalyticsSection data={analytics} />

              {/* Artikel Terbaru Table (matching mockup) */}
              <section className="bg-[#132538] border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-white">
                    Artikel Terbaru
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection("articles")}
                    className="text-xs font-bold text-[#FDE047] hover:underline cursor-pointer"
                  >
                    Lihat Semua &gt;
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0A1622]/70 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                        <th className="py-3 px-6">Judul Artikel</th>
                        <th className="py-3 px-4">Penulis</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Tanggal</th>
                        <th className="py-3 px-6 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-sm">
                      {articles.slice(0, 6).map((art) => (
                        <tr key={art.id} className="hover:bg-[#0A1622]/40">
                          <td className="py-3.5 px-6 font-bold text-white max-w-sm truncate">
                            {art.title}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-300">
                            <span className="inline-flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-[#0A1622] border border-slate-700 text-[10px] font-extrabold text-[#D4AF37] flex items-center justify-center">
                                {art.author.charAt(0).toUpperCase()}
                              </span>
                              {art.author}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-block text-[10px] font-extrabold uppercase px-2.5 py-1 rounded border ${
                                statusBadgeStyle[art.status] || statusBadgeStyle.Draft
                              }`}
                            >
                              {art.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-400">
                            {art.createdAt
                              ? new Date(art.createdAt).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                })
                              : "Hari ini"}
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openReviewForArticle(art)}
                                title="Buka Mode Review (Highlight & Komentar)"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#FDE047] hover:bg-[#0A1622] cursor-pointer"
                              >
                                <Highlighter className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditorForArticle(art)}
                                title="Edit Artikel"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#0A1622] cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              {(isSuperAdmin(user) || art.status === "Draft") && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(art)}
                                  title="Hapus Artikel"
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-[#0A1622] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {/* SECTION: TULIS / EDIT ARTIKEL */}
          {section === "editor" && (
            <div className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-800 pb-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">
                    {editingId ? "Edit Naskah Artikel" : "Tulis Artikel Baru"}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    {readMetrics.words} kata • Estimasi {readMetrics.label} • Draft tersimpan otomatis
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPreview(true)}
                    className="inline-flex items-center gap-1.5 bg-[#0A1622] hover:border-[#D4AF37] text-slate-200 border border-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Preview Artikel
                  </button>

                  {isEditorOrAdmin(user) && (
                    <label className="inline-flex items-center gap-2 bg-[#0A1622] border border-[#D4AF37]/40 px-3.5 py-2 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pinToHero}
                        onChange={(e) => setPinToHero(e.target.checked)}
                        className="accent-[#D4AF37]"
                      />
                      <span className="text-xs font-extrabold text-[#FDE047]">
                        Pin ke Hero Carousel
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Cover Upload */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
                <div className="lg:col-span-6">
                  {coverImage ? (
                    <div className="relative rounded-xl overflow-hidden border border-[#D4AF37]/50 bg-[#0A1622]">
                      <img
                        src={coverImage}
                        alt="Preview Sampul"
                        className="w-full h-44 object-cover"
                      />
                      <div className="px-3 py-2 flex items-center justify-between bg-[#071019] text-xs text-slate-300">
                        <span className="truncate">{coverLabel}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCoverImage("");
                            setCoverLabel("");
                          }}
                          className="text-rose-400 font-bold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      className="w-full h-44 border-2 border-dashed border-slate-700 hover:border-[#D4AF37] bg-[#0A1622] rounded-xl flex flex-col items-center justify-center cursor-pointer"
                    >
                      <Upload className="w-6 h-6 text-[#D4AF37] mb-2" />
                      <span className="text-xs font-bold text-white">
                        Upload Gambar Sampul (Auto WebP CDN)
                      </span>
                      <span className="text-[11px] text-slate-400 mt-1">
                        Rekomendasi rasio 16:9 (JPG, PNG, WebP)
                      </span>
                    </button>
                  )}
                </div>

                <div className="lg:col-span-6 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Judul Artikel *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Review Monster Hunter Wilds — Evolusi Berburu Tanpa Batas"
                      className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="otomatis-dari-judul"
                        className="w-full bg-[#0A1622] text-xs text-slate-200 px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        Kategori Kanal
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-[#0A1622] text-xs font-bold text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="GAMING">GAMING</option>
                        <option value="TECH">TECH</option>
                        <option value="COMICS">COMICS</option>
                        <option value="ANIME">ANIME</option>
                        <option value="DEALS">DEALS</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Ringkasan Singkat (Excerpt &amp; Meta Description)
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Ringkasan 1–2 kalimat untuk tampilan kartu beranda dan Google Search..."
                  className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Tags Lintas Kategori (Pisah koma)
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Editor Score (Opsional, 1.0–10.0)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={editorScore}
                    onChange={(e) => setEditorScore(e.target.value)}
                    placeholder="Contoh: 9.2"
                    className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                {isEditorOrAdmin(user) && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Jadwal Auto-Publish (Opsional)
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Isi Naskah Artikel (Rich Text Editor Lengkap)
                </label>
                <RichTextEditor value={bodyHtml} onChange={setBodyHtml} />
              </div>

              {/* Action Buttons: Explicit Draft Save + Review + Schedule + Publish */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetEditorForm();
                    setSection("articles");
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-[#0A1622] border border-slate-700 cursor-pointer"
                >
                  Batal
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Author & all staff can always save as Draft first */}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveWithStatus("Draft")}
                    className="inline-flex items-center gap-1.5 bg-[#0A1622] hover:border-[#D4AF37] text-slate-200 border border-slate-700 text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Simpan Draft
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSaveWithStatus("Pending Review")}
                    className="inline-flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Ajukan Review
                  </button>

                  {isEditorOrAdmin(user) && (
                    <>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveWithStatus("Scheduled")}
                        className="inline-flex items-center gap-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-extrabold px-4 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Jadwalkan
                      </button>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSaveWithStatus("Published")}
                        className="inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Terbitkan Sekarang
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION: DAFTAR ARTIKEL */}
          {section === "articles" && (
            <section className="bg-[#132538] border border-slate-800 rounded-2xl overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black text-white">
                    Daftar Artikel &amp; Alur Publikasi
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Kelola Draft, pengajuan Review, Hero Carousel, serta Edit/Hapus artikel terbit (Super Admin).
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    "SEMUA",
                    "Published",
                    "Pending Review",
                    "Needs Revision",
                    "Scheduled",
                    "Draft",
                  ].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        statusFilter === st
                          ? "bg-[#D4AF37] text-[#0A1622]"
                          : "bg-[#0A1622] text-slate-300 border border-slate-700 hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0A1622] text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      <th className="py-3.5 px-5">Hero</th>
                      <th className="py-3.5 px-4">Artikel</th>
                      <th className="py-3.5 px-4">Penulis</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Views</th>
                      <th className="py-3.5 px-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {filteredArticles.map((art) => (
                      <tr key={art.id} className="hover:bg-[#0A1622]/40">
                        <td className="py-3.5 px-5">
                          <button
                            type="button"
                            onClick={() => handleToggleHero(art)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
                              art.isHero
                                ? "bg-[#D4AF37] text-[#0A1622] border-[#FDE047]"
                                : "bg-[#0A1622] text-slate-400 border-slate-700"
                            }`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                art.isHero ? "fill-[#0A1622]" : ""
                              }`}
                            />
                            {art.isHero ? "Hero" : "Pilih"}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 max-w-md">
                          <div className="flex items-center gap-3">
                            <img
                              src={art.coverImage}
                              alt={art.title}
                              className="w-14 h-10 rounded-lg object-cover border border-slate-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate">
                                {art.title}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {art.category}
                                {art.revisionNote && (
                                  <span className="text-rose-300 ml-2">
                                    • Revisi: {art.revisionNote}
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-300">
                          {art.author}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block text-[10px] font-extrabold uppercase px-2.5 py-1 rounded border ${
                              statusBadgeStyle[art.status] || statusBadgeStyle.Draft
                            }`}
                          >
                            {art.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-bold text-slate-200">
                          {art.views.toLocaleString("id-ID")}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openReviewForArticle(art)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A1622] border border-slate-700 hover:border-[#D4AF37] text-[11px] font-bold text-[#FDE047] cursor-pointer"
                            >
                              <Highlighter className="w-3.5 h-3.5" />
                              Review
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditorForArticle(art)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A1622] border border-slate-700 hover:border-white text-[11px] font-bold text-slate-200 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            {(isSuperAdmin(user) || art.status === "Draft") && (
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(art)}
                                className="p-1.5 rounded-lg bg-[#0A1622] border border-slate-700 hover:border-rose-500 text-rose-400 cursor-pointer"
                                title="Hapus Artikel"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SECTION: MODE REVIEW GOOGLE DOCS STYLE */}
          {section === "review" && activeReviewArticle && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#132538] border border-slate-800 rounded-xl p-3.5">
                <span className="text-xs font-bold text-slate-300">
                  Pilih Naskah untuk Direview:
                </span>
                <select
                  value={String(activeReviewArticle.id)}
                  onChange={(e) => {
                    const match = articles.find(
                      (a) => String(a.id) === e.target.value,
                    );
                    if (match) setReviewTargetId(match.id);
                  }}
                  className="bg-[#0A1622] text-xs font-bold text-white px-3.5 py-2 rounded-lg border border-slate-700 max-w-md w-full sm:w-auto"
                >
                  {articles.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      [{a.status}] {a.title}
                    </option>
                  ))}
                </select>
              </div>

              <GoogleDocsReviewWorkspace
                key={String(activeReviewArticle.id)}
                articleId={String(activeReviewArticle.id)}
                title={activeReviewArticle.title}
                contentHtml={activeReviewArticle.contentHtml}
                status={activeReviewArticle.status}
                currentUser={user}
                onContentChange={async (nextHtml) => {
                  setArticles((prev) =>
                    prev.map((a) =>
                      a.id === activeReviewArticle.id
                        ? { ...a, contentHtml: nextHtml }
                        : a,
                    ),
                  );
                  try {
                    await apiFetch(`/articles/${activeReviewArticle.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ content_html: nextHtml }),
                    });
                  } catch {
                    // local fallback already updated
                  }
                }}
                onStatusTransition={async (nextStatus, revNote) => {
                  try {
                    await apiFetch(`/articles/${activeReviewArticle.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({
                        status: nextStatus,
                        revision_note: revNote || null,
                      }),
                    });
                  } catch {
                    // fallback
                  }
                  setArticles((prev) =>
                    prev.map((a) =>
                      a.id === activeReviewArticle.id
                        ? {
                            ...a,
                            status: nextStatus,
                            revisionNote: revNote || null,
                          }
                        : a,
                    ),
                  );
                  showToast(
                    `Status artikel diperbarui menjadi "${nextStatus}".`,
                  );
                }}
              />
            </div>
          )}

          {/* SECTION: KALENDER KONTEN */}
          {section === "calendar" && (
            <ContentCalendar
              articles={articles}
              onSelectArticle={(id) => {
                const target = articles.find((a) => a.id === id);
                if (target) openEditorForArticle(target);
              }}
            />
          )}

          {/* SECTION: MANAJEMEN USER (SUPER ADMIN) */}
          {section === "users" && isSuperAdmin(user) && (
            <UserManagementPanel currentUser={user} onNotify={showToast} />
          )}

          {/* SECTION: DEALS SCRAPER, TICKER, MODERASI & AUDIT LOG */}
          {section === "operations" && isEditorOrAdmin(user) && (
            <OperationsPanel currentUser={user} onNotify={showToast} />
          )}
        </main>
      </div>

      {/* Preview Artikel Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs overflow-y-auto p-4 sm:p-8">
          <div className="max-w-3xl mx-auto bg-[#0A1622] border border-[#D4AF37]/50 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE047]">
                Preview Tampilan Pembaca
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white bg-[#132538] px-3 py-1.5 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
                Tutup Preview
              </button>
            </div>
            <span className="inline-block bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-3 py-1 rounded-md mb-3">
              {category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mb-3">
              {title || "Judul Artikel Preview"}
            </h1>
            <p className="text-sm text-slate-300 mb-5">{excerpt}</p>
            {coverImage && (
              <img
                src={coverImage}
                alt={title || "Cover"}
                className="w-full max-h-80 object-cover rounded-xl mb-6 border border-slate-800"
              />
            )}
            <ArticleContentRenderer html={bodyHtml} />
          </div>
        </div>
      )}
    </div>
  );
}
