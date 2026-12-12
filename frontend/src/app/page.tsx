import Link from "next/link";
import { Flame, ChevronRight, Tag, Sparkles } from "lucide-react";
import { articles } from "@/data/articles";
import HeroCarousel from "@/components/HeroCarousel";

const hotDeals = [
  { store: "Steam", title: "Cyberpunk 2077", discount: "-50%", price: "Rp 349.500" },
  { store: "Epic Games", title: "Control Ultimate Edition", discount: "GRATIS", price: "Rp 0" },
  { store: "PS Store", title: "God of War Ragnarök", discount: "-38%", price: "Rp 638.000" },
];

export default function HomePage() {
  const latestArticles = articles.slice(3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* BENTO GRID HERO SECTION */}
      <HeroCarousel />

      {/* KONTEN UTAMA & SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Daftar Berita Terbaru (Kiri - 8 Kolom) */}
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6 border-b border-slate-800 pb-3">
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              Berita Terbaru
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
                  {article.editorScore && (
                    <div className="absolute top-3 left-3 bg-[#0A1622]/90 border border-[#D4AF37] text-[#FDE047] font-extrabold text-xs px-2.5 py-1 rounded-md">
                      Skor {article.editorScore.toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#D4AF37] tracking-wider">
                      {article.category}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1 mb-2 group-hover:text-[#FDE047] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-slate-300 line-clamp-2">{article.excerpt}</p>
                  </div>
                  <div className="text-xs text-slate-400 mt-4 flex items-center gap-3">
                    <span>Oleh {article.author}</span>
                    <span>•</span>
                    <span>{article.publishedAt}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Sidebar Promo & Diskon Game (Kanan - 4 Kolom) */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#132538] rounded-xl p-5 border border-slate-800">
            <div className="flex items-center justify-between mb-4 border-b border-slate-700/70 pb-3">
              <h3 className="font-extrabold text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#D4AF37]" />
                Radar Diskon & Gratis
              </h3>
              <Flame className="w-4 h-4 text-[#FDE047]" />
            </div>

            <div className="space-y-3">
              {hotDeals.map((deal, idx) => (
                <div
                  key={idx}
                  className="bg-[#0A1622] p-3.5 rounded-lg border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      {deal.store}
                    </span>
                    <p className="text-sm font-bold text-white">{deal.title}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-2 py-0.5 rounded">
                      {deal.discount}
                    </span>
                    <p className="text-xs font-semibold text-slate-300 mt-1">{deal.price}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/deals"
              className="mt-4 w-full block text-center bg-[#0A1622] hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#0A1622] border border-[#D4AF37]/50 text-xs font-bold py-2.5 rounded-lg transition-colors"
            >
              Lihat Semua Promo Store
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
