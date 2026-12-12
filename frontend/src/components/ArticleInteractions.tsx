"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  Users,
  Star,
  Sparkles,
  CheckCircle2,
  Bookmark,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getStoredUser, saveAuthSession } from "@/lib/auth";

interface ArticleInteractionsProps {
  articleSlug: string;
  category: string;
  editorScore?: number;
  initialCommunityScore: number;
  initialVotes: number;
}

export default function ArticleInteractions({
  articleSlug,
  category,
  editorScore,
  initialCommunityScore,
  initialVotes,
}: ArticleInteractionsProps) {
  const [userRating, setUserRating] = useState<number | null>(null);
  const [communityScore, setCommunityScore] = useState(initialCommunityScore);
  const [totalVotes, setTotalVotes] = useState(initialVotes);
  const [voteNotice, setVoteNotice] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  // Read duration & EXP tracker
  const targetSeconds = 15;
  const [secondsRead, setSecondsRead] = useState(0);
  const [expClaimed, setExpClaimed] = useState(false);
  const totalEngagedRef = useRef(0);
  const completedSentRef = useRef(false);

  // Record view once on mount & send total read duration on unmount
  useEffect(() => {
    apiFetch("/analytics/view", {
      method: "POST",
      token: null,
      body: JSON.stringify({ slug: articleSlug, category }),
    }).catch(() => {});

    const currentUser = getStoredUser();
    if (currentUser) {
      apiFetch<any>(`/articles/${encodeURIComponent(articleSlug)}`)
        .then((data) => {
          if (data?.userVote) setUserRating(data.userVote);
          if (data?.isBookmarked) setBookmarked(true);
        })
        .catch(() => {});
    }

    return () => {
      if (totalEngagedRef.current >= 3) {
        apiFetch("/analytics/read-time", {
          method: "POST",
          token: null,
          keepalive: true,
          body: JSON.stringify({
            slug: articleSlug,
            seconds: totalEngagedRef.current,
            completed: completedSentRef.current,
          }),
        }).catch(() => {});
      }
    };
  }, [articleSlug, category]);

  useEffect(() => {
    setSecondsRead(0);
    setExpClaimed(false);
    completedSentRef.current = false;
    totalEngagedRef.current = 0;

    const timer = setInterval(() => {
      totalEngagedRef.current += 1;
      setSecondsRead((prev) => {
        const next = prev + 1;
        if (next >= targetSeconds && !completedSentRef.current) {
          completedSentRef.current = true;
          setExpClaimed(true);

          const u = getStoredUser();
          if (u) {
            apiFetch<{ awarded: boolean; profile?: any }>("/profiles/exp", {
              method: "POST",
              body: JSON.stringify({
                action: `Membaca selesai artikel ${articleSlug}`,
                amount: 25,
                referenceKey: `read_complete:${articleSlug}`,
                incrementField: "articles_read",
              }),
            })
              .then((res) => {
                if (res?.profile) saveAuthSession(res.profile);
              })
              .catch(() => {});
          }
          clearInterval(timer);
          return targetSeconds;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [articleSlug]);

  const handleVote = async (score: number) => {
    const user = getStoredUser();
    if (!user) {
      setVoteNotice("Masuk terlebih dahulu untuk memberi skor komunitas.");
      return;
    }

    try {
      const res = await apiFetch<{
        article: any;
        userVote: number;
        expAward?: any;
      }>(`/articles/${encodeURIComponent(articleSlug)}/vote`, {
        method: "POST",
        body: JSON.stringify({ score }),
      });

      setUserRating(res.userVote);
      if (res.article) {
        setCommunityScore(Number(res.article.community_score));
        setTotalVotes(Number(res.article.community_votes));
      }
      if (res.expAward?.profile) {
        saveAuthSession(res.expAward.profile);
      }
      setVoteNotice(
        res.expAward?.awarded
          ? `Skor ${score}/10 tersimpan! +15 EXP ditambahkan.`
          : `Skor kamu diperbarui menjadi ${score}/10.`,
      );
    } catch {
      // Graceful fallback update if backend offline
      const updatedTotalScore = communityScore * totalVotes + score;
      const updatedVotes = userRating ? totalVotes : totalVotes + 1;
      setUserRating(score);
      setTotalVotes(updatedVotes);
      setCommunityScore(Number((updatedTotalScore / updatedVotes).toFixed(1)));
      setVoteNotice(`Skor ${score}/10 tercatat (+15 EXP).`);
    }
  };

  const handleBookmark = async () => {
    const user = getStoredUser();
    if (!user) {
      setVoteNotice("Masuk akun untuk menyimpan artikel ke daftar Baca Nanti.");
      return;
    }
    try {
      const res = await apiFetch<{ bookmarked: boolean }>(
        `/bookmarks/${encodeURIComponent(articleSlug)}`,
        { method: "POST" },
      );
      setBookmarked(res.bookmarked);
    } catch {
      setBookmarked((prev) => !prev);
    }
  };

  return (
    <>
      <section className="my-10 bg-[#132538] border border-slate-700/80 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              Penilaian Redaksi &amp; Komunitas
            </h3>
          </div>

          <button
            type="button"
            onClick={handleBookmark}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border transition-colors cursor-pointer ${
              bookmarked
                ? "bg-[#D4AF37] text-[#0A1622] border-[#FDE047]"
                : "bg-[#0A1622] text-slate-300 border-slate-700 hover:border-[#D4AF37]"
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? "fill-[#0A1622]" : ""}`} />
            {bookmarked ? "Tersimpan" : "Simpan Artikel"}
          </button>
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
            <div className="shrink-0 ml-4 w-16 h-16 rounded-xl bg-linear-to-br from-[#D4AF37] to-[#FDE047] text-[#0A1622] flex flex-col items-center justify-center font-black">
              <span className="text-2xl leading-none">
                {editorScore ? Number(editorScore).toFixed(1) : "—"}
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
                    type="button"
                    onClick={() => handleVote(num)}
                    className="w-9 h-9 rounded-lg bg-[#0A1622] hover:bg-[#D4AF37] text-slate-200 hover:text-[#0A1622] border border-slate-700 hover:border-[#D4AF37] font-bold text-sm transition-colors cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#FDE047] font-semibold">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Kamu memberi skor {userRating}/10.
              </span>
              <Link href="/leaderboard" className="text-xs underline text-slate-300 hover:text-[#FDE047]">
                Lihat Leaderboard Pembaca →
              </Link>
            </div>
          )}

          {voteNotice && (
            <p className="text-xs text-slate-300 mt-3">{voteNotice}</p>
          )}
        </div>
      </section>

      {/* Pelacak Durasi Baca & Hadiah EXP */}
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
          <div className="bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Bacaan Selesai! +25 EXP
          </div>
        )}
      </div>
    </>
  );
}
