"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  FileText,
  Clock,
  CheckCircle2,
  Plus,
  Eye,
  Calendar,
  Send,
  Sparkles,
  Upload,
  X,
  Star,
} from "lucide-react";
import RichTextEditor from "@/components/RichTextEditor";
import { HeroSlide } from "@/components/HeroCarousel";

type ArticleStatus = "Published" | "Scheduled" | "Review" | "Draft";

interface EditorialItem {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  status: ArticleStatus;
  scheduleDate: string;
  views: string;
  coverImage: string;
  isHero: boolean;
  editorScore?: number;
}

const initialPipeline: EditorialItem[] = [
  {
    id: 1,
    slug: "gta-vi-rilis-trailer-baru",
    title: "GTA VI Rilis Trailer Baru: Peta Vice City Terkonfirmasi Dua Kali Lebih Luas",
    excerpt:
      "Rockstar Games memamerkan detail cuaca dinamis, kerapatan NPC, dan eksplorasi area rawa Leonida yang masif.",
    category: "GAMING",
    author: "Redaksi Intense",
    status: "Published",
    scheduleDate: "12 Des 2026 • 14:00",
    views: "18.420",
    coverImage:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80",
    isHero: true,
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
    status: "Published",
    scheduleDate: "12 Des 2026 • 10:30",
    views: "12.910",
    coverImage:
      "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1400&q=80",
    isHero: true,
    editorScore: 9.8,
  },
  {
    id: 3,
    slug: "handheld-pc-gaming-terbaik-akhir-tahun",
    title: "Perbandingan Handheld PC Gaming Terbaik Akhir Tahun: Steam Deck OLED vs ROG Ally X",
    excerpt:
      "Uji daya tahan baterai, suhu layar, dan performa FPS game AAA terbaru di dua konsol genggam paling populer.",
    category: "TECH",
    author: "Redaksi Intense",
    status: "Published",
    scheduleDate: "11 Des 2026 • 19:00",
    views: "9.840",
    coverImage:
      "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=1400&q=80",
    isHero: true,
    editorScore: 9.0,
  },
  {
    id: 4,
    slug: "daftar-diskon-steam-winter-sale",
    title: "Daftar Lengkap Game Diskon Steam Winter Sale di Bawah Rp 100 Ribu",
    excerpt:
      "Rekomendasi game RPG, action, dan indie terbaik dengan potongan harga hingga 85% di Steam.",
    category: "DEALS",
    author: "Izzan",
    status: "Scheduled",
    scheduleDate: "13 Des 2026 • 09:00",
    views: "—",
    coverImage:
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1400&q=80",
    isHero: false,
  },
  {
    id: 5,
    slug: "penjelasan-ending-chainsaw-man-arc-terbaru",
    title: "Penjelasan Ending Chainsaw Man Arc Terbaru & Teori Kelanjutan Cerita",
    excerpt:
      "Membahas detail tersembunyi di bab terbaru dan petunjuk konflik besar berikutnya.",
    category: "ANIME",
    author: "Izzan",
    status: "Draft",
    scheduleDate: "Konsep",
    views: "—",
    coverImage:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80",
    isHero: false,
  },
];

export default function AdminCmsPage() {
  const [activeTab, setActiveTab] = useState<"pipeline" | "editor">("pipeline");
  const [pipeline, setPipeline] = useState<EditorialItem[]>(initialPipeline);
  const [statusFilter, setStatusFilter] = useState<string>("SEMUA");

  // State Form Editor Artikel Baru
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverName, setCoverName] = useState<string>("");
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("GAMING");
  const [status, setStatus] = useState<ArticleStatus>("Published");
  const [scheduleDate, setScheduleDate] = useState("");
  const [editorScore, setEditorScore] = useState("");
  const [pinToHero, setPinToHero] = useState(true);
  const [tags, setTags] = useState("Gaming, Review, PC");
  const [bodyHtml, setBodyHtml] = useState(
    "<p>Tulis paragraf pembuka berita atau ulasan di sini...</p><h2>Subjudul Pembahasan</h2><p>Gunakan toolbar di atas untuk menambahkan tabel spesifikasi, kutipan, atau mengunggah gambar, GIF, dan video.</p>"
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Sinkronkan daftar berita yang dipilih ke Hero Carousel beranda
  const syncHeroSlides = (items: EditorialItem[]) => {
    const heroSlides: HeroSlide[] = items
      .filter((item) => item.isHero)
      .slice(0, 4)
      .map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        category: item.category,
        author: item.author,
        coverImage: item.coverImage,
        editorScore: item.editorScore,
      }));

    if (heroSlides.length > 0) {
      localStorage.setItem("intense_hero_slides", JSON.stringify(heroSlides));
    }
  };

  useEffect(() => {
    syncHeroSlides(pipeline);
  }, [pipeline]);

  const toggleHeroStatus = (id: number) => {
    const target = pipeline.find((item) => item.id === id);
    if (!target) return;

    const currentHeroCount = pipeline.filter((item) => item.isHero).length;
    if (!target.isHero && currentHeroCount >= 4) {
      setSavedNotice("Maksimal 4 berita aktif di Hero Carousel. Lepas salah satu dulu.");
      setTimeout(() => setSavedNotice(null), 3500);
      return;
    }
    if (target.isHero && currentHeroCount <= 1) {
      setSavedNotice("Minimal harus ada 1 berita aktif di Hero Carousel.");
      setTimeout(() => setSavedNotice(null), 3500);
      return;
    }

    setPipeline((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isHero: !item.isHero } : item
      )
    );
    setSavedNotice(
      !target.isHero
        ? `"${target.title}" ditambahkan ke Hero Carousel Beranda!`
        : `"${target.title}" dilepas dari Hero Carousel.`
    );
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const statusBadgeStyle: Record<ArticleStatus, string> = {
    Published: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
    Scheduled: "bg-sky-500/15 text-sky-400 border-sky-500/40",
    Review: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    Draft: "bg-slate-700/40 text-slate-300 border-slate-600",
  };

  const filteredPipeline = pipeline.filter(
    (item) => statusFilter === "SEMUA" || item.status === statusFilter
  );

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverPreview(URL.createObjectURL(file));
    setCoverName(file.name);
  };

  const clearCover = () => {
    setCoverPreview(null);
    setCoverName("");
    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
  };

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const generatedSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

    const newItem: EditorialItem = {
      id: Date.now(),
      slug: generatedSlug || `artikel-${Date.now()}`,
      title: title.trim(),
      excerpt:
        excerpt.trim() ||
        "Simak ulasan lengkap dan informasi terbaru selengkapnya di portal Intense Gaming.",
      category,
      author: "Izzan",
      status,
      scheduleDate:
        status === "Scheduled" && scheduleDate
          ? scheduleDate.replace("T", " • ")
          : status === "Published"
          ? "Baru saja tayang"
          : status,
      views: status === "Published" ? "1" : "—",
      coverImage:
        coverPreview ||
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80",
      isHero: pinToHero,
      editorScore: editorScore ? parseFloat(editorScore) : undefined,
    };

    setPipeline([newItem, ...pipeline]);
    setTitle("");
    setExcerpt("");
    setEditorScore("");
    clearCover();
    setSavedNotice("Artikel berhasil disimpan dan Hero Carousel diperbarui!");
    setActiveTab("pipeline");

    setTimeout(() => setSavedNotice(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Navigasi Atas */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Profil
          </Link>
          <Link
            href="/"
            className="text-xs font-bold text-[#FDE047] hover:underline"
          >
            Lihat Beranda (Hero Carousel) →
          </Link>
        </div>

        {savedNotice && (
          <div className="inline-flex items-center gap-2 bg-emerald-500 text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-full">
            <CheckCircle2 className="w-4 h-4" />
            {savedNotice}
          </div>
        )}
      </div>

      {/* Header Admin CMS */}
      <header className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-[#D4AF37] uppercase mb-1">
            <Sparkles className="w-4 h-4" />
            Intense Gaming Editorial Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Dapur Redaksi & Analitik CMS
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Pilih berita langsung untuk Hero Carousel beranda, jadwalkan tayang, dan kelola artikel.
          </p>
        </div>

        {/* Tombol Pindah Tab */}
        <div className="flex gap-2 bg-[#0A1622] p-1.5 rounded-xl border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("pipeline")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === "pipeline"
                ? "bg-[#D4AF37] text-[#0A1622]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Alur Redaksi & Hero
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("editor")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === "editor"
                ? "bg-[#D4AF37] text-[#0A1622]"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Plus className="w-4 h-4" />
            Tulis Artikel Baru
          </button>
        </div>
      </header>

      {/* Kartu Ringkasan Analitik */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Total Tayangan (30 Hari)</span>
            <Eye className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-black text-white">128.450</p>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1">
            +18,4% dibanding bulan lalu
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Slide Hero Carousel Aktif</span>
            <Star className="w-4 h-4 text-[#FDE047] fill-[#FDE047]" />
          </div>
          <p className="text-2xl font-black text-white">
            {pipeline.filter((p) => p.isHero).length} / 4 Berita
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Klik ikon bintang di tabel untuk ganti
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Artikel Terbit</span>
            <FileText className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-black text-white">
            {pipeline.filter((p) => p.status === "Published").length} Artikel
          </p>
          <p className="text-[11px] text-[#FDE047] mt-1">
            {pipeline.filter((p) => p.status === "Scheduled").length} terjadwal tayang
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold mb-2">
            <span>Rata-Rata Durasi Baca</span>
            <Clock className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-black text-white">3m 42d</p>
          <p className="text-[11px] text-slate-400 mt-1">
            82% pembaca menyelesaikan artikel
          </p>
        </div>
      </section>

      {/* KONTEN TAB 1: EDITORIAL PIPELINE + PILIH HERO CAROUSEL */}
      {activeTab === "pipeline" ? (
        <section className="bg-[#132538] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Daftar Berita & Pilihan Hero Carousel
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Klik tombol <strong>Hero</strong> pada berita mana saja untuk otomatis menjadikannya slide karosel di beranda.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {["SEMUA", "Published", "Scheduled", "Review", "Draft"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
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
                <tr className="bg-[#0A1622] text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                  <th className="py-3.5 px-5">Hero Carousel</th>
                  <th className="py-3.5 px-4">Sampul & Judul Berita</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Jadwal / Tayang</th>
                  <th className="py-3.5 px-5 text-right">Pembaca</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {filteredPipeline.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#0A1622]/50 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <button
                        type="button"
                        onClick={() => toggleHeroStatus(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
                          item.isHero
                            ? "bg-[#D4AF37] text-[#0A1622] border-[#FDE047]"
                            : "bg-[#0A1622] text-slate-400 border-slate-700 hover:border-[#D4AF37] hover:text-white"
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            item.isHero ? "fill-[#0A1622]" : ""
                          }`}
                        />
                        {item.isHero ? "Aktif" : "Pilih"}
                      </button>
                    </td>
                    <td className="py-4 px-4 max-w-md">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-16 h-11 rounded-lg object-cover border border-slate-700 shrink-0"
                        />
                        <span className="font-bold text-white line-clamp-2">
                          {item.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-xs font-extrabold text-[#D4AF37]">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block text-[11px] font-extrabold px-2.5 py-1 rounded-md border ${
                          statusBadgeStyle[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400">
                      {item.scheduleDate}
                    </td>
                    <td className="py-4 px-5 text-right text-xs font-bold text-slate-200">
                      {item.views}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        /* KONTEN TAB 2: FORM & RICH TEXT EDITOR */
        <form
          onSubmit={handleSaveArticle}
          className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-slate-700/70 pb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-white">
                Tulis Naskah Artikel Baru
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Gambar sampul artikel otomatis dipakai jika Anda mencentang opsi Hero Carousel.
              </p>
            </div>

            <label className="inline-flex items-center gap-2.5 bg-[#0A1622] border border-[#D4AF37]/50 px-4 py-2.5 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={pinToHero}
                onChange={(e) => setPinToHero(e.target.checked)}
                className="accent-[#D4AF37] w-4 h-4"
              />
              <span className="text-xs font-extrabold text-[#FDE047]">
                Jadikan Slide Hero Carousel Beranda
              </span>
            </label>
          </div>

          {/* Upload Gambar Sampul atau Pilih dari Sampul Berita yang Ada */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-300">
              Gambar Sampul Berita (Rasio 16:9)
            </label>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleCoverSelect}
              className="hidden"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-6">
                {coverPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#D4AF37]/60 bg-[#0A1622]">
                    <img
                      src={coverPreview}
                      alt="Preview Sampul"
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-2.5 flex items-center justify-between bg-[#071019] text-xs text-slate-300">
                      <span className="truncate">{coverName}</span>
                      <button
                        type="button"
                        onClick={clearCover}
                        className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300 font-bold cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                        Hapus
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="w-full h-48 border-2 border-dashed border-slate-700 hover:border-[#D4AF37] bg-[#0A1622] rounded-xl p-5 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group"
                  >
                    <Upload className="w-7 h-7 text-[#D4AF37] mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xs font-bold text-white">
                      Upload Gambar Sampul Baru
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      JPG, PNG, WebP, atau GIF (1280x720 px)
                    </p>
                  </button>
                )}
              </div>

              {/* Galeri Cepat Pilih Sampul dari Berita yang Sudah Ada */}
              <div className="lg:col-span-6 bg-[#0A1622] border border-slate-800 rounded-xl p-4">
                <p className="text-xs font-bold text-slate-300 mb-2.5">
                  Atau Pilih Cepat dari Sampul Berita yang Ada:
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {pipeline.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCoverPreview(item.coverImage);
                        setCoverName(`Sampul: ${item.title}`);
                      }}
                      className="group relative rounded-lg overflow-hidden border border-slate-700 hover:border-[#D4AF37] aspect-video cursor-pointer"
                      title={item.title}
                    >
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Judul Artikel *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Review Monster Hunter Wilds — Evolusi Berburu Tanpa Batas"
                className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="lg:col-span-4">
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Kategori Kanal
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="GAMING">GAMING</option>
                <option value="TECH">TECH</option>
                <option value="COMICS">COMICS</option>
                <option value="ANIME">ANIME</option>
                <option value="DEALS">DEALS</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Ringkasan Singkat (Excerpt untuk Hero Carousel & SEO)
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Tulis ringkasan 1–2 kalimat yang tampil di bawah judul Hero Carousel..."
              className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Status Alur Redaksi
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="Published">Published (Tayang Langsung)</option>
                <option value="Scheduled">Scheduled (Jadwal Tayang)</option>
                <option value="Review">Review (Periksa Editor)</option>
                <option value="Draft">Draft (Konsep)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Jadwal Tayang (Jika Scheduled)
              </label>
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Editor Score (Opsional, 1.0 – 10.0)
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="10"
                value={editorScore}
                onChange={(e) => setEditorScore(e.target.value)}
                placeholder="Contoh: 9.2"
                className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Tags (Pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Isi Konten Artikel (Rich Text Editor)
            </label>
            <RichTextEditor value={bodyHtml} onChange={setBodyHtml} />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/70">
            <button
              type="button"
              onClick={() => setActiveTab("pipeline")}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-[#0A1622] border border-slate-700 hover:text-white cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-extrabold text-xs px-6 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Simpan ke Alur Redaksi
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
