"use client";

import { useState, useEffect } from "react";
import { Award, Users, Star, Sparkles, CheckCircle2, X, Flame } from "lucide-react";

interface ArticleInteractionsProps {
  articleSlug: string;
  editorScore?: number;
  initialCommunityScore: number;
  initialVotes: number;
}

export default function ArticleInteractions({
  articleSlug,
  editorScore,
  initialCommunityScore,
  initialVotes,
}: ArticleInteractionsProps) {
  // 1. State Skor Komunitas
  const [userRating, setUserRating] = useState<number | null>(null);
  const [communityScore, setCommunityScore] = useState(initialCommunityScore);
  const [totalVotes, setTotalVotes] = useState(initialVotes);

  // 2. State Pelacak Durasi Baca (EXP)
  const targetSeconds = 15; // Durasi validasi bacaan (15 detik untuk demo)
  const [secondsRead, setSecondsRead] = useState(0);
  const [expClaimed, setExpClaimed] = useState(false);

  // 3. State Pop-up Iklan 3 Detik + Frequency Capping
  const [showPopupAd, setShowPopupAd] = useState(false);

  // Efek Pelacak Waktu Baca
  useEffect(() => {
    setSecondsRead(0);
    setExpClaimed(false);

    const timer = setInterval(() => {
      setSecondsRead((prev) => {
        if (prev + 1 >= targetSeconds) {
          setExpClaimed(true);
          clearInterval(timer);
          return targetSeconds;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [articleSlug]);

  // Efek Pop-up Iklan 3 Detik dengan Frequency Capping (maks 1x per 10 menit)
  useEffect(() => {
    const storageKey = "ig_popup_last_shown";
    const cooldownMs = 10 * 60 * 1000; // 10 menit jeda antar pop-up
    const lastShown = localStorage.getItem(storageKey);
    const now = Date.now();

    if (!lastShown || now - Number(lastShown) > cooldownMs) {
      const adTimer = setTimeout(() => {
        setShowPopupAd(true);
        localStorage.setItem(storageKey, String(Date.now()));
      }, 3000);

      return () => clearTimeout(adTimer);
    }
  }, []);

  // Fungsi Simpan Rating Pembaca
  const handleVote = (score: number) => {
    if (userRating !== null) return;
    const updatedTotalScore = communityScore * totalVotes + score;
    const updatedVotes = totalVotes + 1;
    setUserRating(score);
    setTotalVotes(updatedVotes);
    setCommunityScore(Number((updatedTotalScore / updatedVotes).toFixed(1)));
  };

  return (
    <>
      {/* KOTAK PERBANDINGAN SKOR: EDITOR VS COMMUNITY */}
      <section className="my-10 bg-[#132538] border border-slate-700/80 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-6">
          <Star className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="text-lg sm:text-xl font-extrabold text-white">
            Penilaian Redaksi & Komunitas
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Kartu Skor Editor */}
          <div className="bg-[#0A1622] border border-[#D4AF37]/40 rounded-xl p-5 flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D4AF37] mb-1">
                <Award className="w-4 h-4" />
                Editor Score
              </span>
              <p className="text-sm text-slate-300">
                {editorScore
                  ? "Skor resmi berdasarkan pengujian tim redaksi Intense Gaming."
                  : "Artikel berita/panduan non-review."}
              </p>
            </div>
            <div className="shrink-0 ml-4 w-16 h-16 rounded-xl bg-[#D4AF37] text-[#0A1622] flex flex-col items-center justify-center font-black">
              <span className="text-2xl leading-none">
                {editorScore ? editorScore.toFixed(1) : "—"}
              </span>
              <span className="text-[10px] font-bold uppercase mt-0.5">/ 10</span>
            </div>
          </div>

          {/* Kartu Skor Komunitas */}
          <div className="bg-[#0A1622] border border-slate-700 rounded-xl p-5 flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400 mb-1">
                <Users className="w-4 h-4" />
                Community Score
              </span>
              <p className="text-sm text-slate-300">
                Rata-rata dari <strong className="text-white">{totalVotes} pembaca</strong> terdaftar.
              </p>
            </div>
            <div className="shrink-0 ml-4 w-16 h-16 rounded-xl bg-[#132538] border-2 border-sky-400 text-white flex flex-col items-center justify-center font-black">
              <span className="text-2xl leading-none text-sky-300">
                {communityScore.toFixed(1)}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-0.5">/ 10</span>
            </div>
          </div>
        </div>

        {/* Baris Input Nilai Pembaca */}
        <div className="mt-6 pt-5 border-t border-slate-700/70">
          {userRating === null ? (
            <div>
              <p className="text-xs font-semibold text-slate-300 mb-3">
                Beri nilai kamu untuk topik ini (dapatkan +15 EXP):
              </p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleVote(num)}
                    className="w-9 h-9 rounded-lg bg-[#0A1622] hover:bg-[#D4AF37] text-slate-200 hover:text-[#0A1622] border border-slate-700 hover:border-[#D4AF37] font-bold text-sm transition-colors cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-[#FDE047] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Terima kasih! Kamu memberi skor {userRating}/10 (+15 EXP).
            </div>
          )}
        </div>
      </section>

      {/* PELACAK DURASI BACA & HADIAH EXP (POJOK KIRI BAWAH) */}
      <div className="fixed bottom-5 left-5 z-40">
        {!expClaimed ? (
          <div className="bg-[#132538]/95 backdrop-blur border border-slate-700 text-xs text-slate-200 px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
            <span>
              Membaca: <strong>{secondsRead}</strong>/{targetSeconds} dtk •{" "}
              <span className="text-[#FDE047] font-semibold">+25 EXP</span>
            </span>
          </div>
        ) : (
          <div className="bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Bacaan Selesai! +25 EXP Ditambahkan
          </div>
        )}
      </div>

      {/* POP-UP IKLAN 3 DETIK DENGAN FREQUENCY CAPPING */}
      {showPopupAd && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative bg-[#132538] border-2 border-[#D4AF37] rounded-2xl max-w-md w-full p-6 shadow-2xl text-center">
            <button
              onClick={() => setShowPopupAd(false)}
              aria-label="Tutup promo"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0A1622] text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#FDE047] text-[11px] font-bold px-3 py-1 rounded-full mb-3">
              <Flame className="w-3.5 h-3.5" />
              SPONSORED • STEAM SEASONAL SALE
            </span>

            <h4 className="text-xl font-extrabold text-white mb-2">
              Diskon Game AAA Hingga 75% Minggu Ini!
            </h4>
            <p className="text-sm text-slate-300 mb-5">
              Pantau daftar game gratis dan potongan harga resmi Steam, Epic Games, & PS Store setiap hari di Radar Deals Intense Gaming.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowPopupAd(false)}
                className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-extrabold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Cek Radar Diskon
              </button>
              <button
                onClick={() => setShowPopupAd(false)}
                className="bg-[#0A1622] hover:bg-slate-800 text-slate-300 font-semibold text-sm px-4 py-2.5 rounded-xl border border-slate-700 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
