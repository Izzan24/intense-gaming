import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Tag, Clock } from "lucide-react";
import { fetchPublicArticles } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  return {
    title: `Topik #${decoded}`,
    description: `Semua berita, review, dan panduan terkait #${decoded} di Intense Gaming.`,
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);
  const matching = await fetchPublicArticles({ tag: decodedTag });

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
          <Tag className="w-4 h-4" />
          Arsip Tag Lintas Kategori
        </div>
        <h1 className="text-3xl font-black text-white">#{decodedTag}</h1>
        <p className="text-sm text-slate-300 mt-1">
          Ditemukan {matching.length} artikel dengan tag #{decodedTag}.
        </p>
      </header>

      {matching.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matching.map((article) => (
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
          Belum ada artikel yang cocok dengan tag #{decodedTag}.
        </div>
      )}
    </div>
  );
}
