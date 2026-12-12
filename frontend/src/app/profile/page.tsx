"use client";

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
} from "lucide-react";

const badges = [
  {
    name: "First Blood",
    desc: "Menyelesaikan bacaan artikel pertama",
    unlocked: true,
    icon: BookOpen,
  },
  {
    name: "Critic's Eye",
    desc: "Memberikan 10+ Community Score pada ulasan",
    unlocked: true,
    icon: Star,
  },
  {
    name: "Deal Hunter",
    desc: "Memantau Radar Diskon & Freebies 5 kali",
    unlocked: true,
    icon: Flame,
  },
  {
    name: "Lore Master",
    desc: "Mencapai Level 10 di Intense Gaming",
    unlocked: false,
    icon: ShieldCheck,
  },
];

const expHistory = [
  {
    action: "Membaca selesai: Review Elden Ring: Shadow of the Erdtree",
    exp: "+25 EXP",
    time: "Baru saja",
  },
  {
    action: "Memberi Community Score (9/10) pada ulasan game",
    exp: "+15 EXP",
    time: "2 jam lalu",
  },
  {
    action: "Membaca selesai: GTA VI Rilis Trailer Baru",
    exp: "+25 EXP",
    time: "Kemarin",
  },
  {
    action: "Bonus Login Harian Beruntun (3 Hari)",
    exp: "+30 EXP",
    time: "Kemarin",
  },
];

export default function ProfilePage() {
  const currentLevel = 7;
  const currentExp = 1450;
  const nextLevelExp = 2000;
  const progressPercent = Math.round((currentExp / nextLevelExp) * 100);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Kartu Utama Profil & Progress EXP */}
      <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0A1622] border-2 border-[#D4AF37] flex items-center justify-center text-2xl sm:text-3xl font-black text-[#D4AF37] shrink-0">
              IZ
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-black text-white">Izzan</h1>
                <span className="bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-2.5 py-0.5 rounded-md">
                  LEVEL {currentLevel}
                </span>
              </div>
              <p className="text-sm font-semibold text-[#FDE047]">
                Cyber Vanguard • Hardcore Reviewer
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Bergabung sejak Desember 2026
              </p>
            </div>
          </div>

          {/* Tombol Menuju Dapur Redaksi (Admin CMS) */}
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 bg-[#0A1622] hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#0A1622] border border-[#D4AF37]/60 text-xs font-extrabold px-4 py-2.5 rounded-xl transition-colors"
          >
            <PenTool className="w-4 h-4" />
            Buka Dapur Redaksi (CMS)
          </Link>
        </div>

        {/* Bar Progres EXP */}
        <div className="mt-8 pt-6 border-t border-slate-700/70">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="flex items-center gap-1.5 text-slate-200">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              Progres Menuju Level {currentLevel + 1}
            </span>
            <span className="text-[#FDE047]">
              {currentExp.toLocaleString("id-ID")} / {nextLevelExp.toLocaleString("id-ID")} EXP ({progressPercent}%)
            </span>
          </div>
          <div className="w-full h-3.5 bg-[#0A1622] rounded-full overflow-hidden border border-slate-700">
            <div
              className="h-full bg-linear-to-r from-[#D4AF37] to-[#FDE047] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Butuh <strong>{nextLevelExp - currentExp} EXP</strong> lagi untuk naik ke Level {currentLevel + 1} dan membuka lencana baru.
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
            <p className="text-2xl font-black text-white">34</p>
            <p className="text-xs text-slate-400">Artikel Selesai Dibaca</p>
          </div>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0A1622] border border-slate-700 flex items-center justify-center text-[#D4AF37]">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">18</p>
            <p className="text-xs text-slate-400">Community Score Diberikan</p>
          </div>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#0A1622] border border-slate-700 flex items-center justify-center text-[#D4AF37]">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-black text-white">12</p>
            <p className="text-xs text-slate-400">Diskusi Komunitas</p>
          </div>
        </div>
      </section>

      {/* Koleksi Badge & Riwayat EXP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Koleksi Badge (7 Kolom) */}
        <section className="lg:col-span-7 bg-[#132538] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-5">
            <Trophy className="w-5 h-5 text-[#D4AF37]" />
            Koleksi Lencana (Badges)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.name}
                  className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                    badge.unlocked
                      ? "bg-[#0A1622] border-[#D4AF37]/50"
                      : "bg-[#0A1622]/40 border-slate-800 opacity-50"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? "bg-[#D4AF37] text-[#0A1622]"
                        : "bg-slate-800 text-slate-500"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{badge.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Riwayat EXP (5 Kolom) */}
        <section className="lg:col-span-5 bg-[#132538] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-5">
            <Award className="w-5 h-5 text-[#D4AF37]" />
            Riwayat EXP Terbaru
          </h2>

          <div className="space-y-3">
            {expHistory.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#0A1622] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-200 leading-snug">
                    {item.action}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">{item.time}</p>
                </div>
                <span className="shrink-0 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#FDE047] text-xs font-extrabold px-2.5 py-1 rounded-md">
                  {item.exp}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
