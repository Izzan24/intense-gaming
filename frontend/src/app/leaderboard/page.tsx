"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trophy, Medal, Sparkles, Award } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getRankTitle } from "@/lib/auth";

interface LeaderboardEntry {
  id: string;
  username: string;
  role: string;
  exp: number;
  level: number;
  badges?: string[];
  login_streak?: number;
}

const FALLBACK_LEADERS: LeaderboardEntry[] = [
  { id: "1", username: "Izzan", role: "super_admin", exp: 3450, level: 12, badges: ["First Blood", "Lore Master", "Critic's Eye"], login_streak: 14 },
  { id: "2", username: "Kratos_ID", role: "author", exp: 2290, level: 8, badges: ["First Blood", "Critic's Eye"], login_streak: 9 },
  { id: "3", username: "TechWiz", role: "editor", exp: 1840, level: 7, badges: ["First Blood", "Social Spark"], login_streak: 6 },
  { id: "4", username: "AnimeLover99", role: "reader", exp: 1120, level: 4, badges: ["First Blood"], login_streak: 4 },
  { id: "5", username: "ValkyrieXP", role: "reader", exp: 780, level: 3, badges: ["First Blood"], login_streak: 2 },
];

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>(FALLBACK_LEADERS);

  useEffect(() => {
    apiFetch<LeaderboardEntry[]>("/profiles/leaderboard", { token: null })
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setLeaders(rows);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <header className="bg-linear-to-r from-[#132538] to-[#0E1D2F] border border-[#D4AF37]/40 rounded-2xl p-6 sm:p-8 mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FDE047] mb-2">
          <Trophy className="w-4 h-4 text-[#D4AF37]" />
          Hall of Fame Komunitas
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
          Leaderboard Pembaca Teraktif
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          Peringkat ditentukan dari akumulasi EXP harian, bacaan tuntas, Community Score, dan diskusi berkualitas.
        </p>
      </header>

      {/* Top 3 Podium */}
      {leaders.length >= 3 && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {leaders.slice(0, 3).map((entry, idx) => {
            const medalColors = [
              "border-[#FDE047] bg-[#132538]",
              "border-slate-400/60 bg-[#132538]/80",
              "border-amber-700/70 bg-[#132538]/70",
            ];
            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-6 text-center ${medalColors[idx]}`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#0A1622] border border-[#D4AF37]/60 mx-auto flex items-center justify-center mb-3">
                  <Medal
                    className={`w-6 h-6 ${
                      idx === 0
                        ? "text-[#FDE047]"
                        : idx === 1
                        ? "text-slate-300"
                        : "text-amber-500"
                    }`}
                  />
                </div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#D4AF37]">
                  Peringkat #{idx + 1}
                </span>
                <h2 className="text-xl font-black text-white mt-1">
                  {entry.username}
                </h2>
                <p className="text-xs text-slate-400 mb-3">
                  {getRankTitle(entry.level)} • Lv.{entry.level}
                </p>
                <div className="inline-flex items-center gap-1.5 bg-[#0A1622] border border-slate-700 px-3.5 py-1.5 rounded-full text-xs font-extrabold text-[#FDE047]">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  {entry.exp.toLocaleString("id-ID")} EXP
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Full Table */}
      <section className="bg-[#132538] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0A1622] text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <th className="py-3.5 px-5">Rank</th>
                <th className="py-3.5 px-4">Pembaca</th>
                <th className="py-3.5 px-4">Gelar</th>
                <th className="py-3.5 px-4">Level</th>
                <th className="py-3.5 px-4">Badges</th>
                <th className="py-3.5 px-5 text-right">Total EXP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-sm">
              {leaders.map((entry, idx) => (
                <tr key={entry.id} className="hover:bg-[#0A1622]/40">
                  <td className="py-3.5 px-5 font-black text-[#D4AF37]">
                    #{idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">
                    {entry.username}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    {getRankTitle(entry.level)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="bg-[#0A1622] border border-[#D4AF37]/50 text-[#FDE047] text-xs font-extrabold px-2.5 py-1 rounded-md">
                      Lv.{entry.level}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {Array.isArray(entry.badges) ? entry.badges.length : 1}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right font-black text-[#FDE047]">
                    {entry.exp.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
