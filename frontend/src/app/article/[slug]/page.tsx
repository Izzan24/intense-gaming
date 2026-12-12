import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Tag } from "lucide-react";
import { notFound } from "next/navigation";
import ArticleInteractions from "@/components/ArticleInteractions";
import ArticleContentRenderer from "@/components/ArticleContentRenderer";
import ArticleComments from "@/components/ArticleComments";
import AdSlot from "@/components/AdSlot";
import {
  fetchPublicArticleBySlug,
  fetchRelatedArticles,
  SITE_URL,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchPublicArticleBySlug(slug);
  if (!article) {
    return { title: "Artikel Tidak Ditemukan" };
  }

  const canonical = `${SITE_URL}/article/${article.slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.tags,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAtIso,
      authors: [article.author],
      tags: article.tags,
      images: [
        {
          url: article.image,
          width: 1200,
          height: 675,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.image],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, relatedArticles] = await Promise.all([
    fetchPublicArticleBySlug(slug),
    fetchRelatedArticles(slug),
  ]);

  if (!article) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": article.editorScore ? "Review" : "NewsArticle",
        headline: article.title,
        description: article.excerpt,
        image: [article.image],
        datePublished: article.publishedAtIso || new Date().toISOString(),
        author: {
          "@type": "Person",
          name: article.author,
        },
        publisher: {
          "@type": "Organization",
          name: "Intense Gaming",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/intense-putih.png`,
          },
        },
        mainEntityOfPage: `${SITE_URL}/article/${article.slug}`,
        ...(article.editorScore
          ? {
              reviewRating: {
                "@type": "Rating",
                ratingValue: article.editorScore,
                bestRating: 10,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: article.category,
            item: `${SITE_URL}/category/${article.category.toLowerCase()}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: `${SITE_URL}/article/${article.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Kolom Konten Artikel (8 Kolom) */}
        <div className="lg:col-span-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          <header className="mb-8">
            <Link
              href={`/category/${article.category.toLowerCase()}`}
              className="inline-block bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-3 py-1 rounded-md mb-4"
            >
              {article.category}
            </Link>

            <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-4">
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
              className="w-full max-h-[460px] object-cover"
            />
          </div>

          <ArticleContentRenderer html={article.contentHtml} />

          {/* Clickable Dynamic Tags */}
          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-[#D4AF37] mr-1" />
            {article.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tag/${encodeURIComponent(tag)}`}
                className="text-xs font-semibold bg-[#132538] hover:bg-[#D4AF37] text-slate-300 hover:text-[#0A1622] border border-slate-700 hover:border-[#D4AF37] px-3 py-1 rounded-full transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>

          <ArticleInteractions
            articleSlug={article.slug}
            category={article.category}
            editorScore={article.editorScore}
            initialCommunityScore={article.communityScore}
            initialVotes={article.communityVotes}
          />

          <ArticleComments articleSlug={article.slug} />

          {/* Tag-Matched Related Articles */}
          <section className="mt-14 pt-8 border-t border-slate-800">
            <h3 className="text-lg font-extrabold text-white mb-5">
              Berita Terkait (Berdasarkan Topik &amp; Tag)
            </h3>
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
                    <span className="text-[11px] font-bold text-[#D4AF37]">
                      {rel.category}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1 line-clamp-2 group-hover:text-[#FDE047]">
                      {rel.title}
                    </h4>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Artikel (4 Kolom) */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="sticky top-24 space-y-6">
            <AdSlot variant="sidebar" />

            <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-extrabold text-white mb-3">
                Jelajahi Topik Populer
              </h3>
              <div className="flex flex-wrap gap-2">
                {["Review", "PS5", "Steam", "PC Gaming", "Anime", "Marvel"].map(
                  (tag) => (
                    <Link
                      key={tag}
                      href={`/tag/${encodeURIComponent(tag)}`}
                      className="text-xs font-semibold bg-[#0A1622] hover:bg-[#D4AF37] text-slate-300 hover:text-[#0A1622] border border-slate-700 px-3 py-1 rounded-full transition-colors"
                    >
                      #{tag}
                    </Link>
                  ),
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
