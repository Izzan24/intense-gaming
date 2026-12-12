import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Tag } from "lucide-react";
import { articles } from "@/data/articles";
import ArticleInteractions from "@/components/ArticleInteractions";

export const runtime = "edge";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug) || articles[0];
  const relatedArticles = articles.filter((item) => item.slug !== article.slug).slice(0, 3);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <header className="mb-8">
        <span className="inline-block bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-3 py-1 rounded-md mb-4">
          {article.category}
        </span>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight mb-4">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
          {article.excerpt}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#132538] border border-[#D4AF37] flex items-center justify-center font-extrabold text-[#D4AF37]">
              {article.author.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-white text-sm">{article.author}</p>
              <p className="text-slate-400">{article.authorRole}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              {article.publishedAt}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              {article.readTime}
            </span>
          </div>
        </div>
      </header>

      <div className="rounded-2xl overflow-hidden border border-slate-800 mb-8 bg-[#132538]">
        <img
          src={article.image}
          alt={article.title}
          className="w-full max-h-115 object-cover"
        />
      </div>

      <article className="space-y-5 text-slate-200 text-base sm:text-lg leading-relaxed">
        {article.content.map((block, index) => {
          if (block.type === "h2") {
            return (
              <h2
                key={index}
                className="text-xl sm:text-2xl font-extrabold text-white pt-4 border-l-4 border-[#D4AF37] pl-4"
              >
                {block.text}
              </h2>
            );
          }
          if (block.type === "quote") {
            return (
              <blockquote
                key={index}
                className="my-6 bg-[#132538] border-l-4 border-[#FDE047] p-5 rounded-r-xl italic text-slate-200"
              >
                “{block.text}”
              </blockquote>
            );
          }
          return <p key={index}>{block.text}</p>;
        })}
      </article>

      <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
        <Tag className="w-4 h-4 text-[#D4AF37] mr-1" />
        {article.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs font-semibold bg-[#132538] text-slate-300 border border-slate-700 px-3 py-1 rounded-full"
          >
            #{tag}
          </span>
        ))}
      </div>

      <ArticleInteractions
        articleSlug={article.slug}
        editorScore={article.editorScore}
        initialCommunityScore={article.communityScore}
        initialVotes={article.communityVotes}
      />

      <section className="mt-14 pt-8 border-t border-slate-800">
        <h3 className="text-lg font-extrabold text-white mb-5">Baca Juga Artikel Lainnya</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {relatedArticles.map((rel) => (
            <Link
              key={rel.slug}
              href={`/article/${rel.slug}`}
              className="bg-[#132538] rounded-xl overflow-hidden border border-slate-800 hover:border-[#D4AF37] transition-all group"
            >
              <img
                src={rel.image}
                alt={rel.title}
                className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="p-4">
                <span className="text-[11px] font-bold text-[#D4AF37]">{rel.category}</span>
                <h4 className="text-sm font-bold text-white mt-1 line-clamp-2 group-hover:text-[#FDE047]">
                  {rel.title}
                </h4>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
