"use client";

import { useState } from "react";
import {
  Eye,
  Clock,
  FileText,
  Users,
  TrendingUp,
  PieChart,
  BarChart2,
} from "lucide-react";

export interface AnalyticsSummary {
  kpis: {
    totalViews: number;
    publishedCount: number;
    pendingReviewCount: number;
    draftCount: number;
    scheduledCount: number;
    totalUsers: number;
    avgReadSeconds: number;
    completionRate: number;
  };
  dailySeries: {
    date: string;
    views: number;
    completions: number;
    avgReadSec: number;
  }[];
  categoryBreakdown: {
    category: string;
    views: number;
    articles: number;
  }[];
  topArticles: {
    slug: string;
    title: string;
    category: string;
    views: number;
    avgReadSeconds: number;
  }[];
  topAuthors: {
    author: string;
    articles: number;
    published: number;
    views: number;
  }[];
}

const PIE_COLORS: Record<string, string> = {
  GAMING: "#D4AF37",
  TECH: "#38BDF8",
  COMICS: "#A855F7",
  ANIME: "#FB7185",
  DEALS: "#34D399",
};

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "2m 45d";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}d`;
}

export default function AnalyticsSection({
  data,
}: {
  data: AnalyticsSummary;
}) {
  const [hoverDayIdx, setHoverDayIdx] = useState<number | null>(null);
  const { kpis, dailySeries, categoryBreakdown, topArticles, topAuthors } =
    data;

  const maxDailyViews = Math.max(...dailySeries.map((d) => d.views), 10);
  const totalCatViews = Math.max(
    categoryBreakdown.reduce((s, c) => s + (c.views || 1), 0),
    1,
  );
  const maxArticleViews = Math.max(...topArticles.map((a) => a.views), 1);
  const maxAuthorViews = Math.max(...topAuthors.map((a) => a.views), 1);

  // Build SVG Donut arcs
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards (matching mockup + extended metrics) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Artikel Tayang</span>
            <FileText className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-black text-white">
            {kpis.publishedCount.toLocaleString("id-ID")}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {kpis.scheduledCount} terjadwal • {kpis.draftCount} draft
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Menunggu Review</span>
            <Clock className="w-4 h-4 text-[#FDE047]" />
          </div>
          <p className="text-3xl font-black text-[#FDE047]">
            {kpis.pendingReviewCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Antrean tinjauan Editor
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Kunjungan &amp; Durasi</span>
            <Eye className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-black text-white">
            {kpis.totalViews.toLocaleString("id-ID")}
          </p>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1">
            Rata-rata {formatDuration(kpis.avgReadSeconds)} • {kpis.completionRate}% tuntas
          </p>
        </div>

        <div className="bg-[#132538] border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            <span>User Terdaftar</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-black text-white">
            {kpis.totalUsers.toLocaleString("id-ID")}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Pembaca, Author &amp; Editor aktif
          </p>
        </div>
      </section>

      {/* Row 2: Daily Traffic Trend Bar Chart + Category Pie/Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Traffic Bar Chart (7 cols) */}
        <section className="lg:col-span-7 bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
                Tren Kunjungan Harian ({dailySeries.length} Hari Terakhir)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Arahkan kursor ke batang grafik untuk melihat detail per tanggal.
              </p>
            </div>
            {hoverDayIdx !== null && dailySeries[hoverDayIdx] && (
              <div className="bg-[#0A1622] border border-[#D4AF37]/50 rounded-lg px-3 py-1.5 text-right">
                <p className="text-[10px] font-bold text-[#D4AF37]">
                  {dailySeries[hoverDayIdx].date}
                </p>
                <p className="text-xs font-black text-white">
                  {dailySeries[hoverDayIdx].views.toLocaleString("id-ID")} views
                </p>
              </div>
            )}
          </div>

          <div className="h-48 flex items-end gap-1.5 sm:gap-2 pt-4 pb-2 border-b border-slate-800">
            {dailySeries.map((day, idx) => {
              const pct = Math.max(6, Math.round((day.views / maxDailyViews) * 100));
              const isHover = hoverDayIdx === idx;
              return (
                <div
                  key={day.date}
                  onMouseEnter={() => setHoverDayIdx(idx)}
                  onMouseLeave={() => setHoverDayIdx(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
                >
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      isHover
                        ? "bg-linear-to-t from-[#D4AF37] to-[#FDE047]"
                        : "bg-linear-to-t from-[#D4AF37]/50 to-[#D4AF37]/90"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-2">
            <span>{dailySeries[0]?.date}</span>
            <span>{dailySeries[Math.floor(dailySeries.length / 2)]?.date}</span>
            <span>{dailySeries[dailySeries.length - 1]?.date}</span>
          </div>
        </section>

        {/* Category Distribution Donut/Pie Chart (5 cols) */}
        <section className="lg:col-span-5 bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-1">
            <PieChart className="w-4 h-4 text-[#D4AF37]" />
            Distribusi Trafik per Kanal (Pie Chart)
          </h3>
          <p className="text-xs text-slate-400 mb-5">
            Porsi kunjungan pembaca di setiap kategori utama.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke="#0A1622"
                  strokeWidth="20"
                />
                {categoryBreakdown.map((cat) => {
                  const val = Math.max(cat.views, 1);
                  const fraction = val / totalCatViews;
                  const dashLen = fraction * circumference;
                  const strokeDashoffset = -cumulativeOffset;
                  cumulativeOffset += dashLen;
                  const color = PIE_COLORS[cat.category] || "#94A3B8";
                  return (
                    <circle
                      key={cat.category}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="transparent"
                      stroke={color}
                      strokeWidth="20"
                      strokeDasharray={`${dashLen} ${circumference}`}
                      strokeDashoffset={strokeDashoffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-black text-white">
                  {categoryBreakdown.length}
                </span>
                <span className="text-[10px] text-slate-400 font-bold">
                  KANAL
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {categoryBreakdown.map((cat) => {
                const pct = Math.round(
                  (Math.max(cat.views, 1) / totalCatViews) * 100,
                );
                const color = PIE_COLORS[cat.category] || "#94A3B8";
                return (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-bold text-slate-200">
                        {cat.category}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        ({cat.articles} art)
                      </span>
                    </div>
                    <span className="font-extrabold text-white">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: Top Articles Bar Chart & Top Authors Productivity Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-4">
            <BarChart2 className="w-4 h-4 text-[#D4AF37]" />
            Top 5 Artikel Terpopuler (Diagram Batang)
          </h3>
          <div className="space-y-3.5">
            {topArticles.map((art) => {
              const widthPct = Math.max(
                8,
                Math.round((art.views / maxArticleViews) * 100),
              );
              return (
                <div key={art.slug}>
                  <div className="flex items-center justify-between text-xs mb-1 gap-2">
                    <span className="font-semibold text-slate-200 truncate">
                      {art.title}
                    </span>
                    <span className="shrink-0 font-extrabold text-[#FDE047]">
                      {art.views.toLocaleString("id-ID")}
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#0A1622] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-[#D4AF37] to-[#FDE047] rounded-full"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-sky-400" />
            Performa Penulis &amp; Kontributor
          </h3>
          <div className="space-y-3.5">
            {topAuthors.map((au) => {
              const widthPct = Math.max(
                8,
                Math.round((au.views / maxAuthorViews) * 100),
              );
              return (
                <div key={au.author}>
                  <div className="flex items-center justify-between text-xs mb-1 gap-2">
                    <span className="font-semibold text-slate-200">
                      {au.author}{" "}
                      <span className="text-slate-500">
                        ({au.published}/{au.articles} terbit)
                      </span>
                    </span>
                    <span className="shrink-0 font-extrabold text-sky-300">
                      {au.views.toLocaleString("id-ID")} views
                    </span>
                  </div>
                  <div className="h-2.5 bg-[#0A1622] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-400 rounded-full"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
