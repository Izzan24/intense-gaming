"use client";

import { useEffect, useRef, useState } from "react";
import {
  Highlighter,
  MessageSquarePlus,
  CheckCircle2,
  RotateCcw,
  Send,
  CornerDownRight,
  AlertTriangle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getRoleLabel, IntenseUser, isEditorOrAdmin } from "@/lib/auth";
import { unwrapReviewHighlight } from "@/lib/sanitize";

export interface ReviewCommentItem {
  id: string;
  article_id: string;
  thread_id: string;
  highlight_id: string;
  quote_text: string;
  comment_text: string;
  author_id: string;
  author_name: string;
  author_role: string;
  parent_id?: string | null;
  status: "open" | "resolved";
  resolved_by?: string | null;
  created_at: string;
}

interface ReviewWorkspaceProps {
  articleId: string;
  title: string;
  contentHtml: string;
  status: string;
  currentUser: IntenseUser;
  onContentChange: (nextHtml: string) => void;
  onStatusTransition: (
    nextStatus: "Published" | "Needs Revision" | "Pending Review",
    revisionNote?: string,
  ) => void;
}

export default function GoogleDocsReviewWorkspace({
  articleId,
  title,
  contentHtml,
  status,
  currentUser,
  onContentChange,
  onStatusTransition,
}: ReviewWorkspaceProps) {
  const docRef = useRef<HTMLDivElement>(null);
  const [comments, setComments] = useState<ReviewCommentItem[]>([]);
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);

  // Selection popover state for creating a new highlight + comment
  const [pendingSelection, setPendingSelection] = useState<{
    text: string;
    range: Range;
    top: number;
    left: number;
  } | null>(null);
  const [draftComment, setDraftComment] = useState("");
  const [showNewCommentBox, setShowNewCommentBox] = useState(false);

  // Reply state per thread
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [revisionNote, setRevisionNote] = useState("");
  const canAnnotate = isEditorOrAdmin(currentUser);

  useEffect(() => {
    apiFetch<ReviewCommentItem[]>(
      `/articles/${encodeURIComponent(articleId)}/review-comments`,
    )
      .then((rows) => {
        if (Array.isArray(rows)) setComments(rows);
      })
      .catch(() => {
        const local = localStorage.getItem(`ig_review_comments_${articleId}`);
        if (local) {
          try {
            setComments(JSON.parse(local));
          } catch {
            // ignore
          }
        }
      });
  }, [articleId]);

  const persistLocalComments = (rows: ReviewCommentItem[]) => {
    localStorage.setItem(
      `ig_review_comments_${articleId}`,
      JSON.stringify(rows),
    );
  };

  // Detect text selection inside the document canvas
  const handleMouseUp = () => {
    if (!canAnnotate || !docRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
      if (!showNewCommentBox) setPendingSelection(null);
      return;
    }

    const range = sel.getRangeAt(0);
    const text = sel.toString().trim();
    if (!text || !docRef.current.contains(range.commonAncestorContainer)) {
      return;
    }

    const rect = range.getBoundingClientRect();
    const hostRect = docRef.current.getBoundingClientRect();

    setPendingSelection({
      text,
      range: range.cloneRange(),
      top: Math.max(8, rect.top - hostRect.top - 42),
      left: Math.max(8, Math.min(rect.left - hostRect.left, hostRect.width - 200)),
    });
  };

  // Click an existing <mark data-review-id> inside document -> focus right card
  const handleDocClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const mark = target.closest("mark[data-review-id]") as HTMLElement | null;
    if (mark?.dataset.reviewId) {
      setActiveHighlightId(mark.dataset.reviewId);
    }
  };

  // Scroll document to highlight when clicking right-sidebar comment card
  const focusHighlightInDoc = (highlightId: string) => {
    setActiveHighlightId(highlightId);
    const mark = docRef.current?.querySelector(
      `mark[data-review-id="${highlightId}"]`,
    );
    mark?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleCreateHighlightComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingSelection || !draftComment.trim() || !docRef.current) return;

    const highlightId = `rev_${Date.now()}`;
    const mark = document.createElement("mark");
    mark.setAttribute("data-review-id", highlightId);
    mark.className =
      "bg-amber-400/30 border-b-2 border-amber-400 text-amber-100 px-0.5 rounded-xs cursor-pointer";

    try {
      pendingSelection.range.surroundContents(mark);
    } catch {
      // Fallback if selection crosses element boundaries
      const frag = pendingSelection.range.extractContents();
      mark.appendChild(frag);
      pendingSelection.range.insertNode(mark);
    }

    const updatedHtml = docRef.current.innerHTML;
    onContentChange(updatedHtml);

    let savedRow: ReviewCommentItem;
    try {
      savedRow = await apiFetch<ReviewCommentItem>(
        `/articles/${encodeURIComponent(articleId)}/review-comments`,
        {
          method: "POST",
          body: JSON.stringify({
            threadId: highlightId,
            highlightId,
            quoteText: pendingSelection.text,
            commentText: draftComment.trim(),
          }),
        },
      );
    } catch {
      savedRow = {
        id: `local-${Date.now()}`,
        article_id: articleId,
        thread_id: highlightId,
        highlight_id: highlightId,
        quote_text: pendingSelection.text,
        comment_text: draftComment.trim(),
        author_id: currentUser.id || currentUser.email,
        author_name: currentUser.username,
        author_role: String(currentUser.role || "editor"),
        status: "open",
        created_at: new Date().toISOString(),
      };
    }

    const nextComments = [...comments, savedRow];
    setComments(nextComments);
    persistLocalComments(nextComments);

    setActiveHighlightId(highlightId);
    setPendingSelection(null);
    setShowNewCommentBox(false);
    setDraftComment("");
    window.getSelection()?.removeAllRanges();
  };

  const handleReply = async (parent: ReviewCommentItem) => {
    const text = (replyText[parent.thread_id] || "").trim();
    if (!text) return;

    let savedReply: ReviewCommentItem;
    try {
      savedReply = await apiFetch<ReviewCommentItem>(
        `/articles/${encodeURIComponent(articleId)}/review-comments`,
        {
          method: "POST",
          body: JSON.stringify({
            threadId: parent.thread_id,
            highlightId: parent.highlight_id,
            quoteText: parent.quote_text,
            commentText: text,
            parentId: parent.id,
          }),
        },
      );
    } catch {
      savedReply = {
        id: `local-${Date.now()}`,
        article_id: articleId,
        thread_id: parent.thread_id,
        highlight_id: parent.highlight_id,
        quote_text: parent.quote_text,
        comment_text: text,
        author_id: currentUser.id || currentUser.email,
        author_name: currentUser.username,
        author_role: String(currentUser.role || "author"),
        parent_id: parent.id,
        status: parent.status,
        created_at: new Date().toISOString(),
      };
    }

    const next = [...comments, savedReply];
    setComments(next);
    persistLocalComments(next);
    setReplyText((prev) => ({ ...prev, [parent.thread_id]: "" }));
  };

  const handleResolveThread = async (rootComment: ReviewCommentItem) => {
    const nextResolved = rootComment.status !== "resolved";
    try {
      await apiFetch(
        `/articles/${encodeURIComponent(articleId)}/review-comments/${rootComment.id}/resolve`,
        {
          method: "PATCH",
          body: JSON.stringify({ resolved: nextResolved }),
        },
      );
    } catch {
      // fallback
    }

    if (nextResolved) {
      // Unwrap <mark data-review-id> back into clean text inside article HTML
      const cleaned = unwrapReviewHighlight(contentHtml, rootComment.highlight_id);
      onContentChange(cleaned);
    }

    const next = comments.map((c) =>
      c.thread_id === rootComment.thread_id
        ? {
            ...c,
            status: (nextResolved ? "resolved" : "open") as "open" | "resolved",
            resolved_by: nextResolved ? currentUser.username : null,
          }
        : c,
    );
    setComments(next);
    persistLocalComments(next);
  };

  // Group into root threads
  const rootThreads = comments.filter((c) => !c.parent_id);

  return (
    <div className="space-y-5">
      {/* Top Action Bar for Review Mode */}
      <div className="bg-[#132538] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FDE047]">
            <Highlighter className="w-3.5 h-3.5 text-[#D4AF37]" />
            Mode Review Redaksi (Google Docs / M365 Style)
          </span>
          <h2 className="text-lg font-extrabold text-white mt-0.5">{title}</h2>
          <p className="text-xs text-slate-400">
            {canAnnotate
              ? "Blok (select) kalimat mana saja pada naskah di kiri untuk membuat Highlight & Komentar."
              : "Klik komentar di kanan untuk melompat ke bagian yang ditandai Editor, lalu perbaiki & Resolve."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canAnnotate ? (
            <>
              <button
                type="button"
                onClick={() =>
                  onStatusTransition(
                    "Needs Revision",
                    revisionNote ||
                      "Mohon periksa catatan highlight dari Editor sebelum diterbitkan.",
                  )
                }
                className="inline-flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-extrabold px-3.5 py-2 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Kembalikan Revisi
              </button>
              <button
                type="button"
                onClick={() => onStatusTransition("Published")}
                className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Setujui &amp; Publish
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onStatusTransition("Pending Review")}
              className="inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Ajukan Review Ulang
            </button>
          )}
        </div>
      </div>

      {canAnnotate && (
        <div className="bg-[#132538] border border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <input
            type="text"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            placeholder="Catatan ringkas revisi untuk Author (opsional saat mengembalikan artikel)..."
            className="flex-1 bg-[#0A1622] text-xs text-white px-3.5 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      )}

      {/* Split Pane: Left Article Document + Right Threaded Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Highlightable Document Canvas (8 Cols) */}
        <div className="lg:col-span-8 relative bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8">
          {/* Floating Selection Popover */}
          {pendingSelection && canAnnotate && (
            <div
              className="absolute z-30"
              style={{ top: pendingSelection.top, left: pendingSelection.left }}
            >
              {!showNewCommentBox ? (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowNewCommentBox(true)}
                  className="inline-flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] text-xs font-extrabold px-3 py-1.5 rounded-full shadow-xl cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  Highlight &amp; Komentar
                </button>
              ) : (
                <form
                  onSubmit={handleCreateHighlightComment}
                  className="w-72 bg-[#071019] border border-[#D4AF37] rounded-xl p-3 shadow-2xl space-y-2"
                >
                  <p className="text-[10px] text-amber-300 italic line-clamp-2 border-l-2 border-[#D4AF37] pl-2">
                    &ldquo;{pendingSelection.text}&rdquo;
                  </p>
                  <textarea
                    rows={2}
                    autoFocus
                    value={draftComment}
                    onChange={(e) => setDraftComment(e.target.value)}
                    placeholder="Tulis catatan revisi untuk teks ini..."
                    className="w-full bg-[#132538] text-xs text-white p-2 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewCommentBox(false);
                        setPendingSelection(null);
                      }}
                      className="text-[11px] text-slate-400 px-2.5 py-1 cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="bg-[#D4AF37] text-[#0A1622] text-[11px] font-extrabold px-3 py-1 rounded-lg cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="mb-3 pb-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Status Saat Ini: <strong className="text-[#FDE047]">{status}</strong></span>
            <span>{rootThreads.filter((t) => t.status === "open").length} catatan terbuka</span>
          </div>

          <div
            ref={docRef}
            onMouseUp={handleMouseUp}
            onClick={handleDocClick}
            className="space-y-4 text-slate-200 text-base leading-relaxed select-text [&_h1]:text-2xl [&_h1]:font-black [&_h1]:text-white [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-white [&_h2]:border-l-4 [&_h2]:border-[#D4AF37] [&_h2]:pl-3 [&_blockquote]:bg-[#0A1622] [&_blockquote]:border-l-4 [&_blockquote]:border-[#FDE047] [&_blockquote]:p-4 [&_blockquote]:italic [&_table]:w-full [&_th]:border [&_th]:border-slate-700 [&_th]:p-2 [&_td]:border [&_td]:border-slate-700 [&_td]:p-2"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
        </div>

        {/* Right: Google Docs Style Comment Threads Sidebar (4 Cols) */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="bg-[#132538] border border-slate-800 rounded-2xl p-4">
            <h3 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#D4AF37]" />
              Thread Komentar Review ({rootThreads.length})
            </h3>

            {rootThreads.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Belum ada highlight atau catatan review pada naskah ini.
              </p>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {rootThreads.map((thread) => {
                  const replies = comments.filter(
                    (c) => c.parent_id === thread.id,
                  );
                  const isFocused = activeHighlightId === thread.highlight_id;
                  const isResolved = thread.status === "resolved";

                  return (
                    <div
                      key={thread.id}
                      onClick={() => focusHighlightInDoc(thread.highlight_id)}
                      className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
                        isResolved
                          ? "bg-[#0A1622]/40 border-slate-800 opacity-65"
                          : isFocused
                          ? "bg-[#0A1622] border-[#FDE047] shadow-lg"
                          : "bg-[#0A1622] border-slate-700 hover:border-[#D4AF37]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-white">
                            {thread.author_name}
                          </span>
                          <span className="text-[10px] font-bold bg-[#D4AF37]/20 text-[#FDE047] px-1.5 py-0.5 rounded">
                            {getRoleLabel(thread.author_role)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleResolveThread(thread);
                          }}
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded border cursor-pointer ${
                            isResolved
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                              : "bg-[#132538] text-slate-300 border-slate-700 hover:border-emerald-400 hover:text-emerald-300"
                          }`}
                        >
                          {isResolved ? "✓ Resolved" : "Resolve"}
                        </button>
                      </div>

                      {thread.quote_text && (
                        <p className="text-[11px] italic text-amber-300/90 bg-amber-400/10 border-l-2 border-amber-400 px-2 py-1 rounded-r mb-2 line-clamp-2">
                          &ldquo;{thread.quote_text}&rdquo;
                        </p>
                      )}

                      <p className="text-xs text-slate-200 leading-relaxed">
                        {thread.comment_text}
                      </p>

                      {/* Replies */}
                      {replies.length > 0 && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2">
                          {replies.map((rep) => (
                            <div
                              key={rep.id}
                              className="flex items-start gap-1.5 text-xs"
                            >
                              <CornerDownRight className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-[#FDE047]">
                                  {rep.author_name}:{" "}
                                </span>
                                <span className="text-slate-300">
                                  {rep.comment_text}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Reply input */}
                      {!isResolved && (
                        <div
                          className="mt-2.5 flex gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={replyText[thread.thread_id] || ""}
                            onChange={(e) =>
                              setReplyText((prev) => ({
                                ...prev,
                                [thread.thread_id]: e.target.value,
                              }))
                            }
                            placeholder="Balas catatan ini..."
                            className="flex-1 bg-[#132538] text-[11px] text-white px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                          />
                          <button
                            type="button"
                            onClick={() => handleReply(thread)}
                            className="bg-[#D4AF37] text-[#0A1622] text-[11px] font-extrabold px-2.5 py-1.5 rounded-lg cursor-pointer"
                          >
                            Balas
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
