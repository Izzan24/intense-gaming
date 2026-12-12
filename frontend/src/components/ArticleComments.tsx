"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Send,
  ShieldCheck,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import {
  getRoleLabel,
  getStoredUser,
  IntenseUser,
  isEditorOrAdmin,
} from "@/lib/auth";

interface CommentItem {
  id: string;
  article_slug: string;
  user_id: string;
  author_name: string;
  author_level: number;
  author_role: string;
  content: string;
  created_at: string;
}

export default function ArticleComments({
  articleSlug,
}: {
  articleSlug: string;
}) {
  const [user, setUser] = useState<IntenseUser | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [content, setContent] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();
    window.addEventListener("intense-auth-change", sync);
    window.addEventListener("storage", sync);

    apiFetch<CommentItem[]>(`/comments/${encodeURIComponent(articleSlug)}`, {
      token: null,
    })
      .then((rows) => {
        if (Array.isArray(rows)) setComments(rows);
      })
      .catch(() => {
        const local = localStorage.getItem(`ig_comments_${articleSlug}`);
        if (local) {
          try {
            setComments(JSON.parse(local));
          } catch {
            // ignore
          }
        }
      });

    return () => {
      window.removeEventListener("intense-auth-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, [articleSlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!user) {
      setError("Silakan masuk akun terlebih dahulu untuk ikut berdiskusi.");
      return;
    }

    const trimmed = content.trim();
    if (trimmed.length < 3) {
      setError("Komentar minimal 3 karakter.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ comment: CommentItem; expAward?: any }>(
        `/comments/${encodeURIComponent(articleSlug)}`,
        {
          method: "POST",
          body: JSON.stringify({ content: trimmed, website: honeypot }),
        },
      );
      setComments((prev) => [res.comment, ...prev]);
      setContent("");
      setNotice(
        res.expAward?.awarded
          ? "Komentar terkirim! +10 EXP ditambahkan."
          : "Komentar terkirim!",
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      // Only fallback locally if backend is unreachable (network/timeout), not on anti-spam rejection
      if (
        msg.includes("Failed to fetch") ||
        msg.includes("aborted") ||
        msg.includes("NetworkError")
      ) {
        const localItem: CommentItem = {
          id: `local-${Date.now()}`,
          article_slug: articleSlug,
          user_id: user.id || user.email,
          author_name: user.username,
          author_level: user.level || 1,
          author_role: String(user.role || "reader"),
          content: trimmed,
          created_at: new Date().toISOString(),
        };
        const updated = [localItem, ...comments];
        setComments(updated);
        localStorage.setItem(
          `ig_comments_${articleSlug}`,
          JSON.stringify(updated),
        );
        setContent("");
        setNotice("Komentar disimpan (mode offline preview).");
      } else {
        setError(msg || "Gagal mengirim komentar.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/comments/${id}`, { method: "DELETE" });
    } catch {
      // ignore if local fallback
    }
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <section className="mt-10 bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#D4AF37]" />
          Diskusi Pembaca ({comments.length})
        </h3>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Dilindungi Anti-Spam (+10 EXP)
        </span>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-7 space-y-3">
          {/* Honeypot field hidden from real users */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`Tulis pendapatmu sebagai ${user.username}...`}
            className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 p-4 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
          />

          {error && (
            <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/40 px-3.5 py-2.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              Maksimal 1 tautan per komentar • Jeda 20 detik antar kiriman.
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-5 py-2.5 rounded-xl cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Mengirim..." : "Kirim Komentar"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-7 bg-[#0A1622] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-300">
            Masuk akun untuk berdiskusi dan mengumpulkan +10 EXP per komentar.
          </p>
          <Link
            href="/login"
            className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl transition-colors"
          >
            Masuk / Daftar
          </Link>
        </div>
      )}

      {comments.length > 0 ? (
        <div className="space-y-3.5">
          {comments.map((item) => {
            const canDelete =
              user &&
              (isEditorOrAdmin(user) ||
                user.id === item.user_id ||
                user.username === item.author_name);

            return (
              <div
                key={item.id}
                className="bg-[#0A1622] border border-slate-800 rounded-xl p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-7 h-7 rounded-lg bg-[#132538] border border-[#D4AF37]/50 text-[#FDE047] text-xs font-black flex items-center justify-center">
                      {item.author_name.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {item.author_name}
                    </span>
                    <span className="text-[10px] font-extrabold bg-[#D4AF37]/15 text-[#FDE047] border border-[#D4AF37]/40 px-2 py-0.5 rounded-md">
                      Lv.{item.author_level || 1}
                    </span>
                    {item.author_role !== "reader" && (
                      <span className="text-[10px] font-extrabold bg-sky-500/15 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-md">
                        {getRoleLabel(item.author_role)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus komentar"
                        className="text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-400 text-center py-4">
          Belum ada komentar. Jadilah pembaca pertama yang memulai diskusi!
        </p>
      )}
    </section>
  );
}
