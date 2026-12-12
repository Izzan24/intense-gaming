"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flame, Gift, ExternalLink, Tag, Clock } from "lucide-react";
import CountdownTimer from "@/components/CountdownTimer";
import {
  defaultSaleEvents,
  GameDeal,
  gameDeals as fallbackDeals,
  SaleEvent,
} from "@/data/deals";
import { fetchPublicDeals, fetchSaleEvents } from "@/lib/api";

export default function DealsPage() {
  const [deals, setDeals] = useState<GameDeal[]>(fallbackDeals);
  const [events, setEvents] = useState<SaleEvent[]>(defaultSaleEvents);
  const [selectedStore, setSelectedStore] = useState<string>("SEMUA");
  const [onlyFree, setOnlyFree] = useState<boolean>(false);

  useEffect(() => {
    fetchPublicDeals().then((items) => {
      if (items.length > 0) setDeals(items);
    });
    fetchSaleEvents().then((evs) => {
      if (evs.length > 0) setEvents(evs);
    });
  }, []);

  const stores = ["SEMUA", "Steam", "Epic Games", "PS Store"];

  const filteredDeals = deals.filter((deal) => {
    const matchStore =
      selectedStore === "SEMUA" || deal.store === selectedStore;
    const matchFree = !onlyFree || deal.isFree;
    return matchStore && matchFree;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      {/* Banner Header Deals */}
      <header className="bg-linear-to-r from-[#132538] to-[#0E1D2F] border border-[#D4AF37]/40 rounded-2xl p-6 sm:p-8 mb-8">
        <div className="inline-flex items-center gap-1.5 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#FDE047] text-xs font-extrabold px-3 py-1 rounded-full mb-3">
          <Flame className="w-3.5 h-3.5" />
          RADAR PROMO &amp; FREEBIES HARIAN
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
          Diskon Game, Jadwal Sale &amp; Klaim Gratis
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
          Pantauan otomatis potongan harga musiman dan game gratis resmi dari Steam, Epic Games Store, dan PlayStation Store.
        </p>

        {/* Baris Filter */}
        <div className="mt-6 pt-5 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {stores.map((store) => (
              <button
                key={store}
                type="button"
                onClick={() => setSelectedStore(store)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  selectedStore === store
                    ? "bg-[#D4AF37] text-[#0A1622]"
                    : "bg-[#0A1622] text-slate-300 hover:text-white border border-slate-700"
                }`}
              >
                {store}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFree(!onlyFree)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
              onlyFree
                ? "bg-emerald-500 text-[#0A1622] border-emerald-400"
                : "bg-[#0A1622] text-emerald-400 border-emerald-500/40 hover:border-emerald-400"
            }`}
          >
            <Gift className="w-4 h-4" />
            {onlyFree
              ? "Menampilkan: Game Gratis Saja"
              : "Filter: Game Gratis (Rp 0)"}
          </button>
        </div>
      </header>

      {/* Widget Hitung Mundur Event Sale Besar */}
      <section className="mb-10">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#D4AF37] flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4" />
          Hitung Mundur Event Sale &amp; Reset Freebies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {events.map((ev) => (
            <a
              key={ev.id}
              href={ev.eventUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#132538] border border-slate-800 hover:border-[#D4AF37]/70 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase bg-[#D4AF37]/20 text-[#FDE047] border border-[#D4AF37]/40 px-2.5 py-0.5 rounded-full">
                    {ev.badgeText}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {ev.store}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-white">
                  {ev.title}
                </h3>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
                <CountdownTimer endsAt={ev.endsAt} />
                <ExternalLink className="w-4 h-4 text-[#D4AF37] shrink-0" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Grid Kartu Promo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDeals.map((deal) => (
          <div
            key={deal.id}
            className="bg-[#132538] rounded-2xl overflow-hidden border border-slate-800 hover:border-[#D4AF37] transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="relative h-44 overflow-hidden">
                <img
                  src={deal.image}
                  alt={deal.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 bg-[#0A1622]/90 text-white text-[11px] font-bold px-3 py-1 rounded-md border border-slate-700">
                  {deal.store}
                </span>
                <span
                  className={`absolute top-3 right-3 text-xs font-black px-3 py-1 rounded-md ${
                    deal.isFree
                      ? "bg-emerald-400 text-[#0A1622]"
                      : "bg-[#D4AF37] text-[#0A1622]"
                  }`}
                >
                  {deal.discount}
                </span>
              </div>

              <div className="p-5">
                <p className="text-xs text-slate-400 mb-1">{deal.genre}</p>
                <h2 className="text-lg font-extrabold text-white mb-3 group-hover:text-[#FDE047] transition-colors">
                  {deal.title}
                </h2>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 bg-[#0A1622] px-2.5 py-1 rounded border border-slate-800">
                    <Tag className="w-3 h-3 text-[#D4AF37]" />
                    {deal.validUntil}
                  </div>
                  {deal.endsAt && (
                    <CountdownTimer endsAt={deal.endsAt} compact />
                  )}
                </div>
              </div>
            </div>

            <div className="px-5 pb-5 pt-3 border-t border-slate-700/60 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 line-through">
                  {deal.originalPrice}
                </p>
                <p
                  className={`text-lg font-black ${
                    deal.isFree ? "text-emerald-400" : "text-[#FDE047]"
                  }`}
                >
                  {deal.finalPrice}
                </p>
              </div>

              <a
                href={deal.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-extrabold text-xs px-4 py-2.5 rounded-xl transition-colors"
              >
                {deal.isFree ? "Klaim Gratis" : "Ke Store"}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
