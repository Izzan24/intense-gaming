import Link from "next/link";
import { Flame, ChevronRight, Tag, Sparkles, Clock } from "lucide-react";
import HeroCarousel, { HeroSlide } from "@/components/HeroCarousel";
import AdSlot from "@/components/AdSlot";
import CountdownTimer from "@/components/CountdownTimer";
import {
  fetchPublicArticles,
  fetchPublicDeals,
  fetchSaleEvents,
} from "@/lib/api";

export const revalidate = 60;

export default async function HomePage() {
  const [allArticles, deals, saleEvents] = await Promise.all([
    fetchPublicArticles(),
    fetchPublicDeals(),
    fetchSaleEvents(),
  ]);

  const heroItems = allArticles.filter((a) => a.isHero).slice(0, 4);
  const initialHeroSlides: HeroSlide[] = (
    heroItems.length > 0 ? heroItems : allArticles.slice(0, 3)
  ).map((a, idx) => ({
    id: a.id || idx + 1,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    author: a.author,
    coverImage: a.image,
    editorScore: a.editorScore,
  }));

  const latestArticles = allArticles.slice(0, 8);
  const hotDeals = deals.slice(0, 3);
  const primaryEvent = saleEvents[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* HERO CAROUSEL */}
      <HeroCarousel initialSlides={initialHeroSlides} />

      {/* KONTEN UTAMA & SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daftar Berita Terbaru (8 Kolom) */}
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-3">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              Berita &amp; Ulasan Terbaru
            </h2>
            <Link
              href="/category/gaming"
              className="text-xs font-semibold text-[#D4AF37] hover:text-[#FDE047] flex items-center gap-1"
            >
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-5">
            {latestArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/article/${article.slug}`}
                className="bg-[#132538] rounded-xl overflow-hidden border border-slate-800 hover:border-[#D4AF37]/60 transition-all flex flex-col sm:flex-row group"
              >
                <div className="sm:w-60 h-44 sm:h-auto relative shrink-0 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {article.editorScore !== undefined && (
                    <div className="absolute top-3 left-3 bg-[#0A1622]/90 border border-[#D4AF37] text-[#FDE047] font-extrabold text-xs px-2.5 py-1 rounded-md">
                      Skor {Number(article.editorScore).toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-[#D4AF37] tracking-wider">
                        {article.category}
                      </span>
                      {article.tags.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-semibold bg-[#0A1622] text-slate-400 px-2 py-0.5 rounded border border-slate-800"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1 mb-2 group-hover:text-[#FDE047] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>
                  <div className="text-xs text-slate-400 mt-4 flex items-center gap-3">
                    <span>Oleh {article.author}</span>
                    <span>•</span>
                    <span>{article.publishedAt}</span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Sidebar Countdown, Deals & AdSense Slot (4 Kolom) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Widget Countdown Event Sale Terdekat */}
          {primaryEvent && (
            <div className="bg-linear-to-br from-[#132538] to-[#0E1D2F] rounded-xl p-5 border border-[#D4AF37]/40">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FDE047]">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Countdown Event Sale
                </span>
                <span className="text-[10px] font-black bg-[#D4AF37] text-[#0A1622] px-2 py-0.5 rounded">
                  {primaryEvent.store}
                </span>
              </div>
              <p className="text-sm font-extrabold text-white mb-3">
                {primaryEvent.title}
              </p>
              <CountdownTimer endsAt={primaryEvent.endsAt} />
              <Link
                href="/deals"
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FDE047] hover:underline"
              >
                Pantau semua jadwal promo →
              </Link>
            </div>
          )}

          {/* Widget Radar Diskon & Gratis */}
          <div className="bg-[#132538] rounded-xl p-5 border border-slate-800">
            <div className="flex items-center justify-between mb-4 border-b border-slate-700/70 pb-3">
              <h3 className="font-extrabold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#D4AF37]" />
                Radar Diskon &amp; Gratis
              </h3>
              <Flame className="w-4 h-4 text-[#FDE047]" />
            </div>

            <div className="space-y-3">
              {hotDeals.map((deal) => (
                <a
                  key={deal.id}
                  href={deal.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0A1622] hover:border-[#D4AF37]/60 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      {deal.store}
                    </span>
                    <p className="text-sm font-bold text-white truncate">
                      {deal.title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-xs font-extrabold px-2 py-0.5 rounded ${
                        deal.isFree
                          ? "bg-emerald-400 text-[#0A1622]"
                          : "bg-[#D4AF37] text-[#0A1622]"
                      }`}
                    >
                      {deal.discount}
                    </span>
                    <p className="text-xs font-semibold text-slate-300 mt-1">
                      {deal.finalPrice}
                    </p>
                  </div>
                </a>
              ))}
            </div>

            <Link
              href="/deals"
              className="mt-4 w-full block text-center bg-[#0A1622] hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#0A1622] border border-[#D4AF37]/50 text-xs font-bold py-2.5 rounded-lg transition-colors"
            >
              Lihat Semua Promo Store
            </Link>
          </div>

          {/* Slot Iklan Strategis Sidebar */}
          <AdSlot variant="sidebar" />
        </aside>
      </div>
    </div>
  );
}
