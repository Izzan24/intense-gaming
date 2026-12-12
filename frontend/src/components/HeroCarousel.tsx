"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Flame, Clock, Award } from "lucide-react";
import { canCreateArticle, getStoredUser } from "@/lib/auth";
import { fetchPublicArticles } from "@/lib/api";

export interface HeroSlide {
  id: string | number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  coverImage: string;
  editorScore?: number;
}

export const defaultHeroSlides: HeroSlide[] = [
  {
    id: 1,
    slug: "gta-vi-rilis-trailer-baru-vice-city",
    title: "GTA VI Rilis Trailer Baru: Peta Vice City Terkonfirmasi Dua Kali Lebih Luas",
    excerpt:
      "Rockstar Games memamerkan detail grafis generasi terbaru beserta mekanik cuaca dinamis yang memengaruhi gameplay secara real-time.",
    category: "GAMING",
    author: "Redaksi Intense",
    coverImage:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80",
    editorScore: 9.5,
  },
  {
    id: 2,
    slug: "review-elden-ring-shadow-of-the-erdtree",
    title: "Review Elden Ring: Shadow of the Erdtree — Standar Baru Ekspansi Action RPG",
    excerpt:
      "FromSoftware menghadirkan tantangan bos paling intens dan desain dunia vertikal yang luar biasa padat.",
    category: "GAMING",
    author: "Izzan",
    coverImage:
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1400&q=80",
    editorScore: 9.5,
  },
  {
    id: 3,
    slug: "benchmark-gpu-generasi-baru-ray-tracing",
    title: "Benchmark GPU Generasi Baru: Performa Ray Tracing Melonjak 45%",
    excerpt:
      "Pengujian sintetis dan game AAA resolusi 4K menunjukkan efisiensi daya baru yang jauh lebih dingin dibanding seri sebelumnya.",
    category: "TECH",
    author: "Izzan",
    coverImage:
      "https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&w=1200&q=80",
    editorScore: 8.9,
  },
];

export default function HeroCarousel({
  initialSlides,
}: {
  initialSlides?: HeroSlide[];
}) {
  const [slides, setSlides] = useState<HeroSlide[]>(
    initialSlides && initialSlides.length > 0 ? initialSlides : defaultHeroSlides,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [canEditHero, setCanEditHero] = useState(false);

  useEffect(() => {
    const checkPermission = () => {
      setCanEditHero(canCreateArticle(getStoredUser()));
    };

    checkPermission();
    window.addEventListener("storage", checkPermission);
    window.addEventListener("intense-auth-change", checkPermission);

    // Try live backend hero slides first, fallback to localStorage / defaults
    fetchPublicArticles({ hero: true }).then((items) => {
      if (items.length > 0) {
        const mapped: HeroSlide[] = items.slice(0, 4).map((a, idx) => ({
          id: a.id || idx + 1,
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          category: a.category,
          author: a.author,
          coverImage: a.image,
          editorScore: a.editorScore,
        }));
        setSlides(mapped);
      }
    });

    return () => {
      window.removeEventListener("storage", checkPermission);
      window.removeEventListener("intense-auth-change", checkPermission);
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeIndex] || slides[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-12">
      {/* Slide Utama (8 Kolom) */}
      <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-slate-800 bg-[#132538] min-h-[360px] sm:min-h-[440px] group">
        <img
          src={currentSlide.coverImage}
          alt={currentSlide.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#0A1622] via-[#0A1622]/65 to-transparent" />

        {/* Badge Atas */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-black px-3 py-1 rounded-md">
            <Flame className="w-3.5 h-3.5" />
            {currentSlide.category}
          </span>

          {currentSlide.editorScore !== undefined && (
            <span className="inline-flex items-center gap-1 bg-[#0A1622]/90 border border-[#D4AF37] text-[#FDE047] text-xs font-extrabold px-2.5 py-1 rounded-md">
              <Award className="w-3.5 h-3.5" />
              {Number(currentSlide.editorScore).toFixed(1)}
            </span>
          )}
        </div>

        {/* Konten Bawah Slide */}
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
          <Link href={`/article/${currentSlide.slug}`}>
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight hover:text-[#FDE047] transition-colors mb-2.5">
              {currentSlide.title}
            </h1>
          </Link>
          <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 max-w-2xl mb-4">
            {currentSlide.excerpt}
          </p>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{currentSlide.author}</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                Pilihan Redaksi
              </span>
            </div>

            {slides.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Slide sebelumnya"
                  className="p-2 rounded-lg bg-[#0A1622]/80 hover:bg-[#D4AF37] text-white hover:text-[#0A1622] border border-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Slide berikutnya"
                  className="p-2 rounded-lg bg-[#0A1622]/80 hover:bg-[#D4AF37] text-white hover:text-[#0A1622] border border-slate-700 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Daftar Berita Terpilih di Karosel (4 Kolom Kanan) */}
      <div className="lg:col-span-4 flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
            Sorotan Utama ({slides.length})
          </span>

          {canEditHero && (
            <Link
              href="/admin"
              className="text-[11px] font-semibold text-slate-400 hover:text-[#FDE047] transition-colors"
            >
              Atur di CMS →
            </Link>
          )}
        </div>

        {slides.map((slide, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`text-left p-3 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                isSelected
                  ? "bg-[#132538] border-[#D4AF37] shadow-lg"
                  : "bg-[#132538]/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <img
                src={slide.coverImage}
                alt={slide.title}
                className="w-20 h-16 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold text-[#D4AF37]">
                  {slide.category}
                </span>
                <h2
                  className={`text-xs sm:text-sm font-bold line-clamp-2 leading-snug mt-0.5 ${
                    isSelected ? "text-[#FDE047]" : "text-white"
                  }`}
                >
                  {slide.title}
                </h2>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
