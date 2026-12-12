"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Link2,
  Quote,
  Table,
  Image as ImageIcon,
  Video,
  Upload,
  Eraser,
  Code,
  EyeOff,
  Loader2,
  FolderOpen,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  onMediaUploaded?: (info: { url: string; savedPercent?: number }) => void;
}

interface MediaAsset {
  name: string;
  url: string;
}

export default function RichTextEditor({
  value,
  onChange,
  onMediaUploaded,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastExternalValueRef = useRef<string>(value);

  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState("3");

  // Media Library Modal
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaAsset[]>([]);

  // Keep contentEditable synced when parent switches article being edited
  useEffect(() => {
    if (
      editorRef.current &&
      !isHtmlMode &&
      value !== lastExternalValueRef.current &&
      editorRef.current.innerHTML !== value
    ) {
      editorRef.current.innerHTML = value;
    }
    lastExternalValueRef.current = value;
  }, [value, isHtmlMode]);

  useEffect(() => {
    if (editorRef.current && !isHtmlMode) {
      editorRef.current.innerHTML = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncContent = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastExternalValueRef.current = html;
      onChange(html);
    }
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current) {
      const range = sel.getRangeAt(0);
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const applyFormat = (command: string, commandValue?: string) => {
    if (isHtmlMode) return;
    restoreSelection();
    document.execCommand(command, false, commandValue);
    saveSelection();
    syncContent();
  };

  const handleFontSizeChange = (size: string) => {
    setFontSize(size);
    if (isHtmlMode) return;
    restoreSelection();
    document.execCommand("fontSize", false, size);
    saveSelection();
    syncContent();
  };

  const insertImageHtml = (url: string, altText: string, widthPercent: string) => {
    const safeAlt = altText.replace(/"/g, "&quot;");
    const imgHtml = `
      <figure style="margin: 1rem auto; max-width: ${widthPercent};">
        <img src="${url}" alt="${safeAlt}" style="width: 100%; border-radius: 0.75rem; border: 1px solid #334155;" />
        <figcaption style="font-size: 0.75rem; color: #94a3b8; margin-top: 0.35rem; text-align: center;">${safeAlt}</figcaption>
      </figure>
      <p><br/></p>
    `;
    document.execCommand("insertHTML", false, imgHtml);
  };

  const uploadAndInsertFiles = async (files: FileList | File[]) => {
    if (isHtmlMode) return;
    restoreSelection();
    setUploading(true);
    setUploadNotice(null);

    const fileList = Array.from(files);

    for (const file of fileList) {
      let finalUrl = "";
      let noticeText = "";

      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await apiFetch<{
          url: string;
          savedPercent?: number;
          mimeType?: string;
        }>("/media/upload", {
          method: "POST",
          body: formData,
          timeoutMs: 15000,
        });
        finalUrl = res.url;
        noticeText = res.savedPercent
          ? `Diunggah ke WebP CDN (hemat ${res.savedPercent}%)`
          : "Diunggah ke CDN";
        onMediaUploaded?.({ url: res.url, savedPercent: res.savedPercent });
      } catch {
        // Fallback to local object URL if backend/storage unavailable
        finalUrl = URL.createObjectURL(file);
        noticeText = "Preview lokal (backend storage belum terhubung)";
      }

      if (file.type.startsWith("image/")) {
        const altInput =
          window.prompt(
            `Alt Text SEO untuk gambar "${file.name}":`,
            file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
          ) || file.name;
        const sizeChoice =
          window.prompt(
            "Ukuran tampilan gambar? Ketik: 100 (Full), 75 (Sedang), atau 50 (Kecil)",
            "100",
          ) || "100";
        const widthPct = ["50", "75", "100"].includes(sizeChoice.trim())
          ? `${sizeChoice.trim()}%`
          : "100%";

        restoreSelection();
        insertImageHtml(finalUrl, altInput, widthPct);
      } else if (file.type.startsWith("video/")) {
        restoreSelection();
        const videoHtml = `
          <div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;">
            <video controls src="${finalUrl}" style="width: 100%; display: block;"></video>
          </div>
          <p><br/></p>
        `;
        document.execCommand("insertHTML", false, videoHtml);
      }

      if (noticeText) setUploadNotice(noticeText);
    }

    setUploading(false);
    saveSelection();
    syncContent();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadAndInsertFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadAndInsertFiles(e.dataTransfer.files);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.files;
    if (items && items.length > 0) {
      e.preventDefault();
      uploadAndInsertFiles(items);
    }
  };

  const openMediaLibrary = async () => {
    setShowLibrary(true);
    try {
      const items = await apiFetch<MediaAsset[]>("/media");
      if (Array.isArray(items)) setLibraryItems(items);
    } catch {
      setLibraryItems([]);
    }
  };

  const insertFromLibrary = (asset: MediaAsset) => {
    setShowLibrary(false);
    if (isHtmlMode) return;
    restoreSelection();
    const alt =
      window.prompt("Alt Text SEO untuk gambar:", asset.name) || asset.name;
    insertImageHtml(asset.url, alt, "100%");
    saveSelection();
    syncContent();
  };

  const insertLink = () => {
    if (isHtmlMode) return;
    restoreSelection();
    const sel = window.getSelection();
    const selectedText = sel ? sel.toString().trim() : "";
    const rawUrl = window.prompt(
      "Masukkan URL tautan (contoh: https://intensegaming.id):",
    );
    if (!rawUrl || !rawUrl.trim()) return;

    const finalUrl = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;

    if (selectedText) {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${selectedText}</a>`,
      );
    } else {
      const label = window.prompt("Teks tautan:", finalUrl) || finalUrl;
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${label.trim()}</a>&nbsp;`,
      );
    }

    saveSelection();
    syncContent();
  };

  const insertImageByUrl = () => {
    if (isHtmlMode) return;
    restoreSelection();
    const url = window.prompt(
      "Masukkan URL gambar/GIF (.jpg / .png / .gif / .webp):",
    );
    if (!url || !url.trim()) return;
    const alt =
      window.prompt("Alt Text SEO untuk gambar:", "Media artikel") ||
      "Media artikel";
    const size =
      window.prompt("Ukuran tampilan? (100, 75, atau 50)", "100") || "100";
    const widthPct = ["50", "75", "100"].includes(size.trim())
      ? `${size.trim()}%`
      : "100%";

    insertImageHtml(url.trim(), alt, widthPct);
    saveSelection();
    syncContent();
  };

  const insertVideoEmbed = () => {
    if (isHtmlMode) return;
    restoreSelection();
    const input = window.prompt(
      "Masukkan link YouTube (biasa/Shorts), Vimeo, file .mp4, atau kode <iframe>:",
    );
    if (!input || !input.trim()) return;

    const trimmed = input.trim();
    let embedHtml = "";

    if (trimmed.toLowerCase().startsWith("<iframe")) {
      embedHtml = `<div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;">${trimmed}</div><p><br/></p>`;
    } else if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
      let videoId = "";
      if (trimmed.includes("watch?v=")) {
        videoId = trimmed.split("watch?v=")[1]?.split("&")[0] || "";
      } else if (trimmed.includes("youtu.be/")) {
        videoId = trimmed.split("youtu.be/")[1]?.split("?")[0] || "";
      } else if (trimmed.includes("/shorts/")) {
        videoId = trimmed.split("/shorts/")[1]?.split("?")[0] || "";
      } else if (trimmed.includes("/embed/")) {
        videoId = trimmed.split("/embed/")[1]?.split("?")[0] || "";
      }

      if (videoId) {
        embedHtml = `<div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;"><iframe src="https://www.youtube.com/embed/${videoId}" title="YouTube video player" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowfullscreen></iframe></div><p><br/></p>`;
      }
    } else if (trimmed.includes("vimeo.com/")) {
      const vimeoId = trimmed.split("vimeo.com/")[1]?.split("?")[0] || "";
      if (vimeoId) {
        embedHtml = `<div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;"><iframe src="https://player.vimeo.com/video/${vimeoId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowfullscreen></iframe></div><p><br/></p>`;
      }
    } else if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
      embedHtml = `<div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;"><video controls src="${trimmed}" style="width: 100%; display: block;"></video></div><p><br/></p>`;
    } else {
      embedHtml = `<div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;"><iframe src="${trimmed}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowfullscreen></iframe></div><p><br/></p>`;
    }

    if (embedHtml) {
      document.execCommand("insertHTML", false, embedHtml);
      saveSelection();
      syncContent();
    }
  };

  const insertTable = () => {
    if (isHtmlMode) return;
    restoreSelection();
    const tableHtml = `
      <table>
        <thead>
          <tr>
            <th>Komponen / Aspek</th>
            <th>Spesifikasi / Detail</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Platform</td>
            <td>PC, PS5, Xbox Series X|S</td>
          </tr>
          <tr>
            <td>Target Performa</td>
            <td>4K 60 FPS / Ray Tracing</td>
          </tr>
        </tbody>
      </table>
      <p><br/></p>
    `;
    document.execCommand("insertHTML", false, tableHtml);
    saveSelection();
    syncContent();
  };

  const insertSpoilerBlock = () => {
    if (isHtmlMode) return;
    restoreSelection();
    const sel = window.getSelection();
    const selectedText = sel ? sel.toString().trim() : "";
    const body =
      selectedText ||
      "Tulis bagian cerita/ending yang mengandung spoiler di dalam kotak ini...";
    const spoilerHtml = `<div data-spoiler="true" style="border: 1px dashed #D4AF37; background: #132538; padding: 0.85rem 1rem; border-radius: 0.75rem; margin: 1rem 0;"><p><strong>[SPOILER]</strong> ${body}</p></div><p><br/></p>`;
    document.execCommand("insertHTML", false, spoilerHtml);
    saveSelection();
    syncContent();
  };

  const clearFormatting = () => {
    if (isHtmlMode) return;
    restoreSelection();
    document.execCommand("removeFormat", false);
    document.execCommand("unlink", false);
    document.execCommand("formatBlock", false, "P");
    setFontSize("3");
    saveSelection();
    syncContent();
  };

  const toggleHtmlMode = () => {
    if (isHtmlMode) {
      setIsHtmlMode(false);
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = value;
        }
      }, 0);
    } else {
      syncContent();
      setIsHtmlMode(true);
    }
  };

  const btnClass =
    "p-1.5 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer";

  return (
    <div
      className={`bg-[#0A1622] border rounded-xl overflow-hidden transition-colors ${
        isDragging ? "border-[#FDE047] ring-2 ring-[#D4AF37]/40" : "border-slate-700"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/ogg"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Toolbar Editor Lengkap */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#132538] px-3 py-2.5 border-b border-slate-700">
        <div className="flex flex-wrap items-center gap-1">
          {/* Undo & Redo */}
          <button
            type="button"
            onClick={() => applyFormat("undo")}
            disabled={isHtmlMode}
            title="Undo"
            className={btnClass}
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("redo")}
            disabled={isHtmlMode}
            title="Redo"
            className={btnClass}
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Ukuran Font */}
          <select
            value={fontSize}
            onMouseDown={saveSelection}
            onChange={(e) => handleFontSizeChange(e.target.value)}
            disabled={isHtmlMode}
            title="Ukuran Font"
            className="bg-[#0A1622] text-xs font-semibold text-slate-200 px-2 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37] disabled:opacity-40 cursor-pointer mr-1"
          >
            <option value="2">Kecil</option>
            <option value="3">Normal</option>
            <option value="4">Sedang</option>
            <option value="5">Besar</option>
            <option value="6">Ekstra</option>
          </select>

          {/* Heading H1 - H3 */}
          <button type="button" onClick={() => applyFormat("formatBlock", "H1")} disabled={isHtmlMode} title="Heading 1" className={btnClass}>
            <Heading1 className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("formatBlock", "H2")} disabled={isHtmlMode} title="Heading 2" className={btnClass}>
            <Heading2 className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("formatBlock", "H3")} disabled={isHtmlMode} title="Heading 3" className={btnClass}>
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Bold, Italic, Underline, Strikethrough */}
          <button type="button" onClick={() => applyFormat("bold")} disabled={isHtmlMode} title="Bold" className={btnClass}>
            <Bold className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("italic")} disabled={isHtmlMode} title="Italic" className={btnClass}>
            <Italic className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("underline")} disabled={isHtmlMode} title="Underline" className={btnClass}>
            <Underline className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("strikeThrough")} disabled={isHtmlMode} title="Strikethrough" className={btnClass}>
            <Strikethrough className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Bullet & Numbered List */}
          <button type="button" onClick={() => applyFormat("insertUnorderedList")} disabled={isHtmlMode} title="Bullet List" className={btnClass}>
            <List className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("insertOrderedList")} disabled={isHtmlMode} title="Numbered List" className={btnClass}>
            <ListOrdered className="w-4 h-4" />
          </button>

          {/* Text Alignment */}
          <button type="button" onClick={() => applyFormat("justifyLeft")} disabled={isHtmlMode} title="Rata Kiri" className={btnClass}>
            <AlignLeft className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("justifyCenter")} disabled={isHtmlMode} title="Rata Tengah" className={btnClass}>
            <AlignCenter className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("justifyRight")} disabled={isHtmlMode} title="Rata Kanan" className={btnClass}>
            <AlignRight className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => applyFormat("justifyFull")} disabled={isHtmlMode} title="Rata Kanan-Kiri (Justify)" className={btnClass}>
            <AlignJustify className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Upload Media (WebP CDN) & Media Library */}
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={() => fileInputRef.current?.click()}
            disabled={isHtmlMode || uploading}
            title="Upload Gambar (Auto WebP CDN) atau Video"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold bg-[#D4AF37]/15 text-[#FDE047] border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#0A1622] disabled:opacity-40 transition-colors cursor-pointer"
          >
            {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            Upload Media
          </button>

          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={openMediaLibrary}
            disabled={isHtmlMode}
            title="Pilih dari Galeri CDN"
            className={btnClass}
          >
            <FolderOpen className="w-4 h-4 text-[#D4AF37]" />
          </button>

          {/* Link, Blockquote, Table, URL Image, Video Embed, Spoiler Block, Clear Format */}
          <button type="button" onMouseDown={saveSelection} onClick={insertLink} disabled={isHtmlMode} title="Sisip Tautan" className={btnClass}>
            <Link2 className="w-4 h-4 text-[#D4AF37]" />
          </button>
          <button type="button" onClick={() => applyFormat("formatBlock", "BLOCKQUOTE")} disabled={isHtmlMode} title="Kutipan (Blockquote)" className={btnClass}>
            <Quote className="w-4 h-4" />
          </button>
          <button type="button" onMouseDown={saveSelection} onClick={insertTable} disabled={isHtmlMode} title="Sisip Tabel" className={btnClass}>
            <Table className="w-4 h-4 text-[#D4AF37]" />
          </button>
          <button type="button" onMouseDown={saveSelection} onClick={insertImageByUrl} disabled={isHtmlMode} title="URL Gambar" className={btnClass}>
            <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
          </button>
          <button type="button" onMouseDown={saveSelection} onClick={insertVideoEmbed} disabled={isHtmlMode} title="Embed Video (YouTube/Vimeo/MP4)" className={btnClass}>
            <Video className="w-4 h-4 text-[#D4AF37]" />
          </button>
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={insertSpoilerBlock}
            disabled={isHtmlMode}
            title="Sisip Blok Spoiler (Spoiler-Free Mode)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/25 disabled:opacity-40 cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
            Spoiler
          </button>
          <button
            type="button"
            onClick={clearFormatting}
            disabled={isHtmlMode}
            title="Hapus Format Berantakan"
            className="p-1.5 rounded-lg text-slate-300 hover:text-rose-400 hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle HTML Source */}
        <button
          type="button"
          onClick={toggleHtmlMode}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
            isHtmlMode
              ? "bg-[#D4AF37] text-[#0A1622] border-[#D4AF37]"
              : "bg-[#0A1622] text-slate-300 border-slate-700 hover:border-[#D4AF37]"
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          {isHtmlMode ? "Mode Visual" : "HTML Source"}
        </button>
      </div>

      {/* Info Bar */}
      {!isHtmlMode && (
        <div className="bg-[#071019] px-4 py-1.5 border-b border-slate-800/80 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            Mendukung <strong>Upload WebP Otomatis</strong>, <strong>Drag &amp; Drop</strong>, <strong>Paste Gambar</strong>, serta blok <strong>Spoiler</strong>.
          </span>
          {uploadNotice && (
            <span className="text-emerald-400 font-semibold">{uploadNotice}</span>
          )}
        </div>
      )}

      {/* Media Library Picker Drawer */}
      {showLibrary && (
        <div className="bg-[#071019] border-b border-slate-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-[#FDE047]">
              Galeri Media CDN (Pilih untuk sisipkan)
            </span>
            <button
              type="button"
              onClick={() => setShowLibrary(false)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Tutup
            </button>
          </div>
          {libraryItems.length > 0 ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-40 overflow-y-auto">
              {libraryItems.map((asset) => (
                <button
                  key={asset.url}
                  type="button"
                  onClick={() => insertFromLibrary(asset)}
                  className="rounded-lg overflow-hidden border border-slate-700 hover:border-[#D4AF37] aspect-video cursor-pointer"
                  title={asset.name}
                >
                  <img
                    src={asset.url}
                    alt={asset.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Belum ada media di penyimpanan CDN atau backend sedang offline.
            </p>
          )}
        </div>
      )}

      {/* Area Penulisan */}
      {isHtmlMode ? (
        <textarea
          value={value}
          onChange={(e) => {
            lastExternalValueRef.current = e.target.value;
            onChange(e.target.value);
          }}
          rows={15}
          className="w-full bg-[#071019] text-emerald-400 font-mono text-xs p-4 focus:outline-none leading-relaxed"
          placeholder="<p>Tulis atau edit kode HTML artikel di sini...</p>"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncContent}
          onMouseUp={saveSelection}
          onKeyUp={saveSelection}
          onPaste={handlePaste}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className="min-h-[360px] p-5 text-base text-slate-200 focus:outline-none leading-relaxed space-y-3 [&_h1]:text-2xl [&_h1]:font-black [&_h1]:text-white [&_h1]:mt-4 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-white [&_h2]:mt-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#FDE047] [&_a]:text-[#FDE047] [&_a]:underline [&_a]:font-semibold [&_u]:underline [&_s]:line-through [&_strike]:line-through [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#D4AF37] [&_blockquote]:bg-[#132538] [&_blockquote]:p-3 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_th]:border [&_th]:border-slate-700 [&_th]:bg-[#132538] [&_th]:text-[#FDE047] [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-slate-700 [&_td]:p-2"
        />
      )}
    </div>
  );
}
