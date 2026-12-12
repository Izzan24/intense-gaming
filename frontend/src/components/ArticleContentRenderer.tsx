"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, ShieldAlert } from "lucide-react";
import AdSlot from "@/components/AdSlot";
import { sanitizePublicHtml, splitHtmlForInArticleAd } from "@/lib/sanitize";

interface ArticleContentRendererProps {
  html: string;
}

const ARTICLE_PROSE_CLASSES =
  "space-y-4 text-slate-200 text-base sm:text-[17px] leading-relaxed " +
  "[&_h1]:text-2xl [&_h1]:sm:text-3xl [&_h1]:font-black [&_h1]:text-white [&_h1]:pt-4 " +
  "[&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-extrabold [&_h2]:text-white [&_h2]:pt-4 [&_h2]:border-l-4 [&_h2]:border-[#D4AF37] [&_h2]:pl-4 " +
  "[&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#FDE047] [&_h3]:pt-2 " +
  "[&_a]:text-[#FDE047] [&_a]:underline [&_a]:font-semibold " +
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1.5 " +
  "[&_blockquote]:my-6 [&_blockquote]:bg-[#132538] [&_blockquote]:border-l-4 [&_blockquote]:border-[#FDE047] [&_blockquote]:p-5 [&_blockquote]:rounded-r-xl [&_blockquote]:italic [&_blockquote]:text-slate-200 " +
  "[&_table]:w-full [&_table]:border-collapse [&_table]:my-5 [&_table]:text-sm " +
  "[&_th]:border [&_th]:border-slate-700 [&_th]:bg-[#132538] [&_th]:text-[#FDE047] [&_th]:p-2.5 [&_th]:text-left [&_th]:font-bold " +
  "[&_td]:border [&_td]:border-slate-700 [&_td]:p-2.5 " +
  "[&_img]:rounded-xl [&_img]:border [&_img]:border-slate-800 [&_img]:my-2 ";

export default function ArticleContentRenderer({
  html,
}: ArticleContentRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanHtml = useMemo(() => sanitizePublicHtml(html), [html]);
  const hasSpoilers = useMemo(
    () => /data-spoiler\s*=\s*["']true["']/i.test(cleanHtml),
    [cleanHtml],
  );
  const [spoilerFreeMode, setSpoilerFreeMode] = useState(true);

  const [partOne, partTwo] = useMemo(
    () => splitHtmlForInArticleAd(cleanHtml, 2),
    [cleanHtml],
  );

  // Sync spoiler styling & click-to-reveal handlers on [data-spoiler="true"] blocks
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const spoilerBlocks = Array.from(
      root.querySelectorAll<HTMLElement>('[data-spoiler="true"]'),
    );

    const cleanups: Array<() => void> = [];

    spoilerBlocks.forEach((block) => {
      block.style.position = "relative";
      block.style.borderRadius = "0.75rem";
      block.style.padding = "1rem 1.25rem";
      block.style.margin = "1.25rem 0";
      block.style.border = "1px solid rgba(212, 175, 55, 0.45)";
      block.style.background = "#132538";
      block.style.transition = "all 0.25s ease";

      const isRevealed = block.dataset.revealed === "true" || !spoilerFreeMode;

      if (isRevealed) {
        block.style.filter = "none";
        block.style.userSelect = "auto";
        block.style.cursor = "default";
        block.title = "";
      } else {
        block.style.filter = "blur(6px)";
        block.style.userSelect = "none";
        block.style.cursor = "pointer";
        block.title = "Klik untuk membuka spoiler";
      }

      const handleClick = () => {
        if (!spoilerFreeMode) return;
        const next = block.dataset.revealed !== "true";
        block.dataset.revealed = next ? "true" : "false";
        block.style.filter = next ? "none" : "blur(6px)";
        block.style.userSelect = next ? "auto" : "none";
        block.style.cursor = next ? "default" : "pointer";
      };

      block.addEventListener("click", handleClick);
      cleanups.push(() => block.removeEventListener("click", handleClick));
    });

    return () => cleanups.forEach((fn) => fn());
  }, [spoilerFreeMode, partOne, partTwo]);

  return (
    <div>
      {hasSpoilers && (
        <div className="mb-6 bg-[#132538] border border-[#D4AF37]/40 rounded-xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs">
            <ShieldAlert className="w-4 h-4 text-[#FDE047] shrink-0" />
            <div>
              <p className="font-extrabold text-white">
                Artikel Ini Mengandung Spoiler Cerita
              </p>
              <p className="text-slate-400">
                {spoilerFreeMode
                  ? "Bagian spoiler disamarkan otomatis. Klik blok blur untuk membukanya satu per satu."
                  : "Semua bagian spoiler sedang ditampilkan."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSpoilerFreeMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-lg border transition-colors cursor-pointer ${
              spoilerFreeMode
                ? "bg-[#D4AF37] text-[#0A1622] border-[#FDE047]"
                : "bg-[#0A1622] text-slate-200 border-slate-700 hover:border-[#D4AF37]"
            }`}
          >
            {spoilerFreeMode ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Spoiler-Free: Aktif
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Tampilkan Semua Spoiler
              </>
            )}
          </button>
        </div>
      )}

      <div ref={containerRef}>
        <article
          className={ARTICLE_PROSE_CLASSES}
          dangerouslySetInnerHTML={{ __html: partOne }}
        />

        {partTwo && (
          <>
            <AdSlot variant="in-article" />
            <article
              className={ARTICLE_PROSE_CLASSES}
              dangerouslySetInnerHTML={{ __html: partTwo }}
            />
          </>
        )}
      </div>
    </div>
  );
}
