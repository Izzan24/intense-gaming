"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Trophy,
  Sparkles,
  BookOpen,
  Star,
  MessageSquare,
  ShieldCheck,
  Flame,
  Award,
  PenTool,
  Bookmark,
  LogIn,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  canCreateArticle,
  getRankTitle,
  getRoleLabel,
  getStoredUser,
  IntenseUser,
  saveAuthSession,
} from "@/lib/auth";

const badgeCatalog = [
  {
    name: "First Blood",
    desc: "Bergabung dan memulai perjalanan di Intense Gaming",
    icon: BookOpen,
  },
  {
    name: "Critic's Eye",
    desc: "Memberikan 5+ Community Score pada ulasan game & tech",
    icon: Star,
  },
  {
    name: "Social Spark",
    desc: "Aktif berdiskusi di kolom komentar pembaca",
    icon: MessageSquare,
  },
  {
    name: "Deal Hunter",
    desc: "Memantau Radar Diskon & Freebies",
    icon: Flame,
  },
  {
    name: "Lore Master",
    desc: "Mencapai Level 10 di Intense Gaming",
    icon: ShieldCheck,
  },
  {
    name: "Editorial Crew",
    desc: "Bagian dari tim penulis atau editor resmi",
    icon: PenTool,
  },
];

interface ExpLog {
  id: string;
  action: string;
  amount: number;
  created_at: string;
}

interface BookmarkItem {
  slug: string;
  title: string;
  category: string;
  cover_image?: string;
}

export default function ProfilePage() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<IntenseUser | null>(null);
  const [expLogs, setExpLogs] = useState<ExpLog[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    setMounted(true);
    const localUser = getStoredUser();
    setUser(localUser);

    if (localUser) {
      apiFetch<{ profile: IntenseUser; expLogs: ExpLog[] }>("/profiles/me")
        .then((res) => {
          if (res?.profile) {
            setUser(res.profile);
            saveAuthSession(res.profile);
          }
          if (Array.isArray(res?.expLogs)) setExpLogs(res.expLogs);
        })
        .catch(() => {});

      apiFetch<BookmarkItem[]>("/bookmarks")
        .then((rows) => {
          if (Array.isArray(rows)) setBookmarks(rows);
        })
        .catch(() => {});
    }
  }, []);

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#132538] border border-slate-800 rounded-2xl p-8">
          <Trophy className="w-12 h-12 text-[#D4AF37] mx-auto mb-4" />
          <h1 className="text-2xl font-black text-white mb-2">
            Masuk untuk Melihat Profil &amp; EXP
          </h1>
          <p className="text-sm text-slate-300 mb-6">
            Kumpulkan EXP dari login harian, membaca artikel hingga selesai, memberi Community Score, dan berdiskusi.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-sm font-extrabold px-6 py-3 rounded-xl"
          >
            <LogIn className="w-4 h-4" />
            Masuk / Daftar Sekarang
          </Link>
        </div>
      </div>
    );
  }

  const currentExp = Number(user.exp || 0);
  const currentLevel = Number(user.level || Math.floor(currentExp / 300) + 1);
  const levelBaseExp = (currentLevel - 1) * 300;
  const nextLevelExp = currentLevel * 300;
  const progressInLevel = Math.max(0, currentExp - levelBaseExp);
  const progressPercent = Math.min(
    100,
    Math.round((progressInLevel / 300) * 100),
  );
  const unlockedNames = Array.isArray(user.badges)
    ? user.badges
    : ["First Blood"];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Kartu Utama Profil & Progress EXP */}
      <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0A1622] border-2 border-[#D4AF37] flex items-center justify-center text-2xl sm:text-3xl font-black text-[#D4AF37] shrink-0">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-black text-white">
                  {user.username}
                </h1>
                <span className="bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-2.5 py-0.5 rounded-md">
                  LEVEL {currentLevel}
                </span>
                <span className="bg-[#0A1622] border border-slate-700 text-slate-300 text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                  {getRoleLabel(user.role)}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#FDE047]">
                {getRankTitle(currentLevel)} • Streak Login:{" "}
                {user.login_streak || 1} Hari
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/leaderboard"
              className="inline-flex items-center justify-center gap-2 bg-[#0A1622] hover:border-[#D4AF37] text-slate-200 border border-slate-700 text-xs font-extrabold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Trophy className="w-4 h-4 text-[#D4AF37]" />
              Leaderboard
            </Link>

            {canCreateArticle(user) && (
              <Link
                href="/admin"
                className="inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2.5 rounded-xl transition-colors"
              >
                <PenTool className="w-4 h-4" />
                Buka Editorial Studio
              </Link>
            )}
          </div>
        </div>

        {/* Bar Progres EXP */}
        <div className="mt-8 pt-6 border-t border-slate-700/70">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="flex items-center gap-1.5 text-slate-200">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              Progres Menuju Level {currentLevel + 1}
            </span>
            <span className="text-[#FDE047]">
              {currentExp.toLocaleString("id-ID")} /{" "}
              {nextLevelExp.toLocaleString("id-ID")} EXP ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-3.5 bg-[#0A1622] rounded-full overflow-hidden border border-slate-700">
            <div
              className="h-full bg-linear-to-r from-[#D4AF37] to-[#FDE047] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Butuh{" "}
            <strong>
              {Math.max(0, nextLevelExp - currentExp)} EXP
            </strong>{" "}
            lagi untuk naik ke Level {currentLevel + 1}.
          </p>
        </div>
      </section>

      {/* Statistik Aktivitas */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0A1622] border border-slate-700 flex items-center justify-center text-[#D4AF37]">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">
              {user.articles_read || 0}
            </p>
            <p className="text-xs text-slate-400">Artikel Selesai Dibaca</p>
          </div>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0A1622] border border-slate-700 flex items-center justify-center text-[#D4AF37]">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">
              {user.votes_cast || 0}
            </p>
            <p className="text-xs text-slate-400">Community Score Diberikan</p>
          </div>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0A1622] border border-slate-700 flex items-center justify-center text-[#D4AF37]">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">
              {user.comments_count || 0}
            </p>
            <p className="text-xs text-slate-400">Komentar Komunitas</p>
          </div>
        </div>
      </section>

      {/* Koleksi Badge & Riwayat EXP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <section className="lg:col-span-7 bg-[#132538] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-5">
            <Trophy className="w-5 h-5 text-[#D4AF37]" />
            Koleksi Lencana (Badges)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badgeCatalog.map((badge) => {
              const Icon = badge.icon;
              const unlocked = unlockedNames.includes(badge.name);
              return (
                <div
                  key={badge.name}
                  className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                    unlocked
                      ? "bg-[#0A1622] border-[#D4AF37]/50"
                      : "bg-[#0A1622]/40 border-slate-800 opacity-50"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      unlocked
                        ? "bg-[#D4AF37] text-[#0A1622]"
                        : "bg-slate-800 text-slate-500"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{badge.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {badge.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-[#132538] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-5">
            <Award className="w-5 h-5 text-[#D4AF37]" />
            Riwayat EXP Terbaru
          </h2>

          {expLogs.length > 0 ? (
            <div className="space-y-3">
              {expLogs.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0A1622] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-200 leading-snug">
                      {item.action}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {new Date(item.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <span className="shrink-0 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE047] text-xs font-extrabold px-2.5 py-1 rounded-md">
                    +{item.amount} EXP
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Baca artikel, beri skor review, atau tulis komentar untuk mencatat riwayat EXP pertamamu!
            </p>
          )}
        </section>
      </div>

      {/* Daftar Artikel Tersimpan (Bookmarks) */}
      <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-4">
          <Bookmark className="w-5 h-5 text-[#D4AF37]" />
          Daftar Baca Nanti ({bookmarks.length})
        </h2>
        {bookmarks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bookmarks.map((bm) => (
              <Link
                key={bm.slug}
                href={`/article/${bm.slug}`}
                className="bg-[#0A1622] border border-slate-800 hover:border-[#D4AF37] rounded-xl p-4 flex items-center gap-3 transition-colors"
              >
                {bm.cover_image && (
                  <img
                    src={bm.cover_image}
                    alt={bm.title}
                    className="w-16 h-12 rounded-lg object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-[#D4AF37]">
                    {bm.category || "ARTIKEL"}
                  </span>
                  <p className="text-sm font-bold text-white truncate">
                    {bm.title || bm.slug}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Belum ada artikel yang disimpan. Klik tombol &ldquo;Simpan Artikel&rdquo; pada halaman berita mana saja.
          </p>
        )}
      </section>
    </div>
  );
}
