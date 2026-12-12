"use client";

import { useEffect, useState } from "react";
import {
  RefreshCw,
  CalendarClock,
  MessageSquareWarning,
  ShieldAlert,
  Trash2,
  Zap,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { IntenseUser, isSuperAdmin } from "@/lib/auth";

export default function OperationsPanel({
  currentUser,
  onNotify,
}: {
  currentUser: IntenseUser;
  onNotify: (msg: string) => void;
}) {
  const [syncing, setSyncing] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Sale Event form
  const [evTitle, setEvTitle] = useState("");
  const [evStore, setEvStore] = useState("Steam");
  const [evEndsAt, setEvEndsAt] = useState("");
  const [evUrl, setEvUrl] = useState("https://store.steampowered.com");

  // Breaking Ticker form
  const [tickerEnabled, setTickerEnabled] = useState(true);
  const [tickerLabel, setTickerLabel] = useState("HOT DEALS");
  const [tickerText, setTickerText] = useState("");
  const [tickerHref, setTickerHref] = useState("/deals");

  useEffect(() => {
    apiFetch<any[]>("/comments/moderation")
      .then((rows) => Array.isArray(rows) && setComments(rows))
      .catch(() => {});

    apiFetch<any>("/settings/ticker")
      .then((t) => {
        if (t) {
          setTickerEnabled(Boolean(t.enabled));
          setTickerLabel(t.label || "HOT DEALS");
          setTickerText(t.text || "");
          setTickerHref(t.href || "/deals");
        }
      })
      .catch(() => {});

    if (isSuperAdmin(currentUser)) {
      apiFetch<any[]>("/audit?limit=40")
        .then((rows) => Array.isArray(rows) && setAuditLogs(rows))
        .catch(() => {});
    }
  }, [currentUser]);

  const handleSyncScraper = async () => {
    setSyncing(true);
    try {
      const res = await apiFetch<{
        epicGamesUpserted: number;
        steamDealsUpserted: number;
      }>("/deals/sync", { method: "POST", timeoutMs: 20000 });
      onNotify(
        `Scraper selesai: ${res.epicGamesUpserted} Epic Freebies & ${res.steamDealsUpserted} Steam Deals diperbarui.`,
      );
    } catch (err: unknown) {
      onNotify(
        err instanceof Error ? err.message : "Gagal menjalankan scraper deals.",
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleCreateSaleEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evEndsAt) return;
    try {
      await apiFetch("/deals/events", {
        method: "POST",
        body: JSON.stringify({
          title: evTitle.trim(),
          store: evStore,
          ends_at: new Date(evEndsAt).toISOString(),
          event_url: evUrl.trim(),
        }),
      });
      setEvTitle("");
      setEvEndsAt("");
      onNotify("Event Countdown Sale baru berhasil ditambahkan!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Gagal menyimpan event.");
    }
  };

  const handleSaveTicker = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/settings/ticker", {
        method: "PUT",
        body: JSON.stringify({
          enabled: tickerEnabled,
          label: tickerLabel,
          text: tickerText,
          href: tickerHref,
        }),
      });
      onNotify("Breaking News Ticker berhasil diperbarui!");
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : "Gagal memperbarui ticker.");
    }
  };

  const handleDeleteComment = async (id: string) => {
    try {
      await apiFetch(`/comments/${id}`, { method: "DELETE" });
      setComments((prev) => prev.filter((c) => c.id !== id));
      onNotify("Komentar dihapus oleh moderator.");
    } catch {
      onNotify("Gagal menghapus komentar.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Auto-Scraper & Sale Countdown Manager */}
        <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#D4AF37]" />
                Auto-Scraper Deals &amp; Countdown Event
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Cron otomatis berjalan tiap 6 jam (Epic Games + Steam). Anda juga bisa memicu sinkronisasi manual kapan saja.
              </p>
            </div>
            <button
              type="button"
              disabled={syncing}
              onClick={handleSyncScraper}
              className="shrink-0 inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-3.5 py-2 rounded-xl cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync Sekarang"}
            </button>
          </div>

          <form
            onSubmit={handleCreateSaleEvent}
            className="pt-4 border-t border-slate-800 space-y-3"
          >
            <p className="text-xs font-bold text-[#FDE047]">
              Tambah Jadwal Hitung Mundur Sale Baru
            </p>
            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Contoh: Steam Spring Sale 2027"
              className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2 rounded-xl border border-slate-700"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={evStore}
                onChange={(e) => setEvStore(e.target.value)}
                className="bg-[#0A1622] text-xs text-white px-3 py-2 rounded-xl border border-slate-700"
              >
                <option value="Steam">Steam</option>
                <option value="Epic Games">Epic Games</option>
                <option value="PS Store">PS Store</option>
              </select>
              <input
                type="datetime-local"
                required
                value={evEndsAt}
                onChange={(e) => setEvEndsAt(e.target.value)}
                className="bg-[#0A1622] text-xs text-white px-3 py-2 rounded-xl border border-slate-700"
              />
            </div>
            <input
              type="url"
              value={evUrl}
              onChange={(e) => setEvUrl(e.target.value)}
              placeholder="URL Event Store"
              className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2 rounded-xl border border-slate-700"
            />
            <button
              type="submit"
              className="bg-[#0A1622] hover:bg-[#D4AF37] text-[#FDE047] hover:text-[#0A1622] border border-[#D4AF37]/50 text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer transition-colors"
            >
              Simpan Countdown Event
            </button>
          </form>
        </section>

        {/* Breaking News Ticker Control */}
        <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#D4AF37]" />
            Breaking News &amp; Pengumuman Bar Atas
          </h3>
          <form onSubmit={handleSaveTicker} className="space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={tickerEnabled}
                onChange={(e) => setTickerEnabled(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              Aktifkan Breaking Ticker di Beranda &amp; Artikel
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <input
                type="text"
                value={tickerLabel}
                onChange={(e) => setTickerLabel(e.target.value)}
                placeholder="Label (BREAKING)"
                className="bg-[#0A1622] text-xs text-white px-3 py-2 rounded-xl border border-slate-700"
              />
              <input
                type="text"
                value={tickerHref}
                onChange={(e) => setTickerHref(e.target.value)}
                placeholder="Link (/deals)"
                className="col-span-2 bg-[#0A1622] text-xs text-white px-3 py-2 rounded-xl border border-slate-700"
              />
            </div>
            <input
              type="text"
              value={tickerText}
              onChange={(e) => setTickerText(e.target.value)}
              placeholder="Teks pengumuman..."
              className="w-full bg-[#0A1622] text-xs text-white px-3.5 py-2 rounded-xl border border-slate-700"
            />
            <button
              type="submit"
              className="bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
            >
              Simpan Pengaturan Ticker
            </button>
          </form>
        </section>
      </div>

      {/* Comment Moderation */}
      <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2 mb-4">
          <MessageSquareWarning className="w-4 h-4 text-[#D4AF37]" />
          Moderasi Komentar Pembaca ({comments.length})
        </h3>
        {comments.length > 0 ? (
          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {comments.map((c) => (
              <div
                key={c.id}
                className="bg-[#0A1622] border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-white">
                    {c.author_name}{" "}
                    <span className="text-slate-500 font-normal">
                      di /article/{c.article_slug}
                    </span>
                  </p>
                  <p className="text-slate-300 truncate">{c.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteComment(c.id)}
                  className="text-rose-400 hover:text-rose-300 p-1.5 cursor-pointer"
                  title="Hapus komentar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Belum ada komentar pembaca yang masuk untuk dimoderasi.
          </p>
        )}
      </section>

      {/* Audit Log (Super Admin only) */}
      {isSuperAdmin(currentUser) && (
        <section className="bg-[#132538] border border-slate-800 rounded-2xl p-6">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2 mb-4">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
            Audit Log Aktivitas CMS (Super Admin)
          </h3>
          {auditLogs.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-[#0A1622] border border-slate-800 rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-bold text-[#FDE047]">
                      {log.actor_name}
                    </span>{" "}
                    <span className="text-slate-400">({log.actor_role})</span>{" "}
                    <span className="text-slate-200 font-mono">
                      {log.action}
                    </span>{" "}
                    <span className="text-slate-500">
                      [{log.target_type}:{log.target_id}]
                    </span>
                  </div>
                  <span className="text-slate-500">
                    {new Date(log.created_at).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Catatan audit aktivitas redaksi dan manajemen user akan tampil di sini setelah aksi dijalankan.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
