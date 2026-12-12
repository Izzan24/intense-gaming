"use client";

import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

export interface CalendarArticleItem {
  id: string | number;
  title: string;
  category: string;
  status: string;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
}

export default function ContentCalendar({
  articles,
  onSelectArticle,
}: {
  articles: CalendarArticleItem[];
  onSelectArticle: (id: string | number) => void;
}) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = new Date(year, month, 1).getDay();

  const monthLabel = cursor.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const dayCells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) dayCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) dayCells.push(d);

  const getArticlesForDay = (day: number) => {
    const datePrefix = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day,
    ).padStart(2, "0")}`;
    return articles.filter((a) => {
      const target = a.scheduledAt || a.publishedAt || a.createdAt || "";
      return target.slice(0, 10) === datePrefix;
    });
  };

  const badgeColors: Record<string, string> = {
    Published: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    Scheduled: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    "Pending Review": "bg-amber-500/20 text-amber-300 border-amber-500/40",
    "Needs Revision": "bg-rose-500/20 text-rose-300 border-rose-500/40",
    Draft: "bg-slate-700/50 text-slate-300 border-slate-600",
  };

  return (
    <section className="bg-[#132538] border border-slate-800 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#D4AF37]" />
            Kalender Konten &amp; Jadwal Tayang Otomatis
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Klik item artikel di kalender untuk membuka editor atau mengubah jadwal rilis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="p-2 rounded-lg bg-[#0A1622] border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-extrabold text-[#FDE047] min-w-[140px] text-center capitalize">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="p-2 rounded-lg bg-[#0A1622] border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-extrabold text-slate-400 uppercase mb-2">
        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {dayCells.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="min-h-[92px] rounded-xl bg-[#0A1622]/30 border border-slate-800/40"
              />
            );
          }
          const items = getArticlesForDay(day);
          const isToday =
            new Date().toISOString().slice(0, 10) ===
            `${year}-${String(month + 1).padStart(2, "0")}-${String(
              day,
            ).padStart(2, "0")}`;

          return (
            <div
              key={day}
              className={`min-h-[92px] rounded-xl p-2 border flex flex-col gap-1.5 ${
                isToday
                  ? "bg-[#0A1622] border-[#D4AF37]"
                  : "bg-[#0A1622]/80 border-slate-800"
              }`}
            >
              <span
                className={`text-xs font-extrabold ${
                  isToday ? "text-[#FDE047]" : "text-slate-400"
                }`}
              >
                {day}
              </span>
              <div className="space-y-1">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectArticle(item.id)}
                    className={`w-full text-left text-[10px] font-bold px-1.5 py-1 rounded border truncate cursor-pointer ${
                      badgeColors[item.status] || badgeColors.Draft
                    }`}
                    title={`${item.status}: ${item.title}`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
