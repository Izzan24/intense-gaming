"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, X, ArrowRight } from "lucide-react";

export default function GlobalPopupAd() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only trigger on homepage or article reading pages
    const isEligibleRoute = pathname === "/" || pathname.startsWith("/article/");
    if (!isEligibleRoute) {
      setOpen(false);
      return;
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const lastShownDate = localStorage.getItem("ig_popup_last_date");
    const shownThisSession = sessionStorage.getItem("ig_popup_session");

    // Frequency Capping: max 1x per session AND max 1x per calendar day
    if (lastShownDate === todayKey || shownThisSession === "1") {
      return;
    }

    const timer = setTimeout(() => {
      setOpen(true);
      localStorage.setItem("ig_popup_last_date", todayKey);
      sessionStorage.setItem("ig_popup_session", "1");
    }, 3000);

    return () => clearTimeout(timer);
  }, [pathname]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Promosi Intense Gaming"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="relative bg-[#132538] border-2 border-[#D4AF37] rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl text-center">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Tutup promo"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0A1622] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#FDE047] text-[11px] font-extrabold px-3 py-1 rounded-full mb-3">
          <Flame className="w-3.5 h-3.5" />
          SPONSORED • RADAR DEALS &amp; FREEBIES
        </span>

        <h4 className="text-xl font-black text-white mb-2">
          Diskon Game AAA Hingga 75% &amp; Game Gratis Mingguan!
        </h4>
        <p className="text-sm text-slate-300 mb-6 leading-relaxed">
          Pantau hitung mundur Steam Sale, Epic Games gratis mingguan, dan promo PS Store langsung di Radar Deals Intense Gaming.
        </p>

        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/deals"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] font-extrabold text-sm px-5 py-2.5 rounded-xl transition-opacity hover:opacity-90"
          >
            Cek Radar Diskon
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="bg-[#0A1622] hover:bg-slate-800 text-slate-300 font-semibold text-sm px-4 py-2.5 rounded-xl border border-slate-700 cursor-pointer"
          >
            Tutup
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-4">
          Iklan ini hanya tampil maksimal 1 kali per hari agar membaca tetap nyaman.
        </p>
      </div>
    </div>
  );
}
