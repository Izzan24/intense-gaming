import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Award, Layers } from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { fetchPublicArticles } from "@/lib/api";

export const dynamic = "force-dynamic";

const categoryDescriptions: Record<string, string> = {
  GAMING:
    "Berita rilis terbaru, ulasan mendalam, update esports, dan panduan game konsol maupun PC.",
  TECH: "Ulasan hardware, benchmark kartu grafis, rakitan PC, gadget gaming, dan perkembangan teknologi terkini.",
  COMICS:
    "Kupas tuntas alur cerita komik Marvel, DC, komik independen, serta bocoran adaptasi layar lebar.",
  ANIME:
    "Jadwal tayang musiman, rekomendasi anime terbaik, berita studio animasi, dan ulasan episode terbaru.",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = slug.toUpperCase();
  return {
    title: `Berita & Ulasan ${cat}`,
    description:
      categoryDescriptions[cat] ||
      `Kumpulan berita dan ulasan ${cat} terbaru di Intense Gaming.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activeCategory = slug.toUpperCase();
  const filteredArticles = await fetchPublicArticles({
    category: activeCategory,
  });

  const allCategories = ["GAMING", "TECH", "COMICS", "ANIME"];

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
        <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-extrabold tracking-widest uppercase mb-2">
          <Layers className="w-4 h-4" />
          Kanal Kategori
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
          {activeCategory}
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mb-6">
          {categoryDescriptions[activeCategory] ||
            "Kumpulan artikel pilihan redaksi Intense Gaming."}
        </p>

        <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-700/70">
          {allCategories.map((cat) => {
            const isActive = cat === activeCategory;
            return (
              <Link
                key={cat}
                href={`/category/${cat.toLowerCase()}`}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  isActive
                    ? "bg-[#D4AF37] text-[#0A1622]"
                    : "bg-[#0A1622] text-slate-300 hover:text-[#FDE047] border border-slate-700"
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>
      </header>

      {filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => (
              <Link
                key={article.slug}
                href={`/article/${article.slug}`}
                className="bg-[#132538] rounded-2xl overflow-hidden border border-slate-800 hover:border-[#D4AF37] transition-all flex flex-col group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {article.editorScore !== undefined && (
                    <div className="absolute top-3 right-3 bg-[#0A1622]/90 border border-[#D4AF37] text-[#FDE047] font-extrabold text-xs px-2.5 py-1 rounded-md flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {Number(article.editorScore).toFixed(1)}
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#D4AF37] tracking-wider">
                      {article.category}
                    </span>
                    <h2 className="text-lg font-bold text-white mt-1 mb-2 leading-snug group-hover:text-[#FDE047] transition-colors">
                      {article.title}
                    </h2>
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-400">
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

          <aside className="lg:col-span-3 space-y-6">
            <AdSlot variant="sidebar" />
          </aside>
        </div>
      ) : (
        <div className="bg-[#132538] border border-slate-800 rounded-2xl p-10 text-center">
          <p className="text-slate-300 text-sm">
            Belum ada artikel di kategori <strong>{activeCategory}</strong>.
          </p>
        </div>
      )}
    </div>
  );
}
