"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Zap, ChevronRight } from "lucide-react";
import { API_URL } from "@/lib/api";

interface TickerConfig {
  enabled: boolean;
  label: string;
  text: string;
  href: string;
}

const FALLBACK_TICKER: TickerConfig = {
  enabled: true,
  label: "HOT DEALS",
  text: "Epic Games Freebies Mingguan & Steam Seasonal Sale Sedang Berlangsung — Cek Radar Deals!",
  href: "/deals",
};

export default function BreakingTicker() {
  const [ticker, setTicker] = useState<TickerConfig>(FALLBACK_TICKER);

  useEffect(() => {
    fetch(`${API_URL}/settings/ticker`, { signal: AbortSignal.timeout(3500) })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.text === "string") {
          setTicker(data);
        }
      })
      .catch(() => {});
  }, []);

  if (!ticker.enabled || !ticker.text) return null;

  return (
    <div className="bg-linear-to-r from-[#071019] via-[#132538] to-[#071019] border-b border-[#D4AF37]/25 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-3">
        <Link
          href={ticker.href || "/deals"}
          className="flex items-center gap-2.5 min-w-0 group"
        >
          <span className="shrink-0 inline-flex items-center gap-1 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] font-black text-[10px] px-2 py-0.5 rounded">
            <Zap className="w-3 h-3 fill-[#0A1622]" />
            {ticker.label}
          </span>
          <span className="truncate text-slate-200 group-hover:text-[#FDE047] transition-colors font-medium">
            {ticker.text}
          </span>
        </Link>
        <Link
          href={ticker.href || "/deals"}
          className="hidden sm:inline-flex items-center gap-0.5 shrink-0 text-[11px] font-bold text-[#D4AF37] hover:text-[#FDE047]"
        >
          Buka <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
