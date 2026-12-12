import Link from "next/link";
import { ArrowLeft, Search, Clock } from "lucide-react";
import { fetchPublicArticles } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "ALL" } = await searchParams;
  const results = await fetchPublicArticles({
    q: q.trim() || undefined,
    category: category !== "ALL" ? category : undefined,
  });

  const categories = ["ALL", "GAMING", "TECH", "COMICS", "ANIME"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <header className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="inline-flex items-center gap-2 text-[#D4AF37] text-xs font-extrabold uppercase tracking-wider mb-2">
          <Search className="w-4 h-4" />
          Pencarian Berita &amp; Topik
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white mb-4">
          {q ? `Hasil pencarian untuk "${q}"` : "Jelajahi Semua Artikel"}
        </h1>

        <form action="/search" method="GET" className="flex flex-wrap gap-3 mb-5">
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Ketik judul game, hardware, anime, atau tag..."
            className="flex-1 min-w-[220px] bg-[#0A1622] text-sm text-white placeholder-slate-500 px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
          />
          {category !== "ALL" && (
            <input type="hidden" name="category" value={category} />
          )}
          <button
            type="submit"
            className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/search?q=${encodeURIComponent(q)}&category=${cat}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                category.toUpperCase() === cat
                  ? "bg-[#D4AF37] text-[#0A1622]"
                  : "bg-[#0A1622] text-slate-300 border border-slate-700 hover:text-[#FDE047]"
              }`}
            >
              {cat === "ALL" ? "Semua Kanal" : cat}
            </Link>
          ))}
        </div>
      </header>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((article) => (
            <Link
              key={article.slug}
              href={`/article/${article.slug}`}
              className="bg-[#132538] rounded-2xl overflow-hidden border border-slate-800 hover:border-[#D4AF37] transition-all flex flex-col group"
            >
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold text-[#D4AF37]">
                    {article.category}
                  </span>
                  <h2 className="text-base font-bold text-white mt-1 mb-2 group-hover:text-[#FDE047]">
                    {article.title}
                  </h2>
                  <p className="text-xs text-slate-300 line-clamp-2">
                    {article.excerpt}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>{article.author}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    {article.readTime}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-[#132538] border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
          Tidak ditemukan artikel yang cocok dengan kata kunci tersebut.
        </div>
      )}
    </div>
  );
}
