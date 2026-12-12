"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Sparkles, ExternalLink } from "lucide-react";

interface AdSlotProps {
  variant?: "sidebar" | "in-article" | "banner";
  slotId?: string;
}

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "";

export default function AdSlot({
  variant = "sidebar",
  slotId = "1234567890",
}: AdSlotProps) {
  useEffect(() => {
    if (!ADSENSE_CLIENT) return;
    try {
      ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
    } catch {
      // Ignore if script not loaded yet
    }
  }, []);

  if (ADSENSE_CLIENT) {
    return (
      <div className="my-6 rounded-xl overflow-hidden border border-slate-800 bg-[#071019] p-2 text-center">
        <span className="block text-[9px] uppercase tracking-widest text-slate-500 mb-1">
          Advertisement
        </span>
        <ins
          className="adsbygoogle block"
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slotId}
          data-ad-format={variant === "in-article" ? "fluid" : "auto"}
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  if (variant === "in-article") {
    return (
      <aside className="my-7 rounded-xl border border-[#D4AF37]/30 bg-linear-to-r from-[#132538] via-[#0E1D2F] to-[#132538] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#D4AF37]">
            Iklan / Slot Partner AdSense Ready
          </span>
          <p className="text-sm font-bold text-white mt-1">
            Butuh Info Diskon Game PC &amp; Konsol Terbaru Setiap Hari?
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Cek game gratis Epic Games dan potongan harga Steam hingga 85%.
          </p>
        </div>
        <Link
          href="/deals"
          className="shrink-0 inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl transition-colors"
        >
          Lihat Deals
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </aside>
    );
  }

  return (
    <aside className="rounded-xl border border-slate-800 bg-[#132538]/80 p-5 text-center">
      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">
        <Sparkles className="w-3 h-3 text-[#D4AF37]" />
        Sponsored • AdSense Slot
      </span>
      <div className="rounded-lg bg-[#0A1622] border border-dashed border-slate-700 p-5">
        <p className="text-sm font-extrabold text-white mb-1">
          Pasang Brand Gaming Kamu di Intense Gaming
        </p>
        <p className="text-xs text-slate-400 mb-3">
          Slot banner sidebar strategis (300×250) siap terhubung dengan Google AdSense atau sponsor langsung.
        </p>
        <Link
          href="/contact"
          className="inline-block text-xs font-extrabold text-[#FDE047] hover:underline"
        >
          Hubungi Tim Partnership →
        </Link>
      </div>
    </aside>
  );
}
