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
  Link2,
  Quote,
  Table,
  Image as ImageIcon,
  Video,
  Upload,
  Eraser,
  Code,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [fontSize, setFontSize] = useState("3");

  useEffect(() => {
    if (editorRef.current && !isHtmlMode) {
      editorRef.current.innerHTML = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncContent = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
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

  // Fungsi memproses file lokal (Image, GIF animasi, maupun Video MP4/WebM)
  const insertLocalFiles = (files: FileList | File[]) => {
    if (isHtmlMode) return;
    restoreSelection();

    Array.from(files).forEach((file) => {
      // Nanti saat backend NestJS + Supabase Storage aktif, bagian ini diganti upload FormData ke API
      const localUrl = URL.createObjectURL(file);

      if (file.type.startsWith("image/")) {
        // Mendukung JPG, PNG, WebP, dan GIF animasi tanpa kehilangan gerakan
        const imgHtml = `
          <figure style="margin: 1rem 0;">
            <img src="${localUrl}" alt="${file.name}" style="max-width: 100%; border-radius: 0.75rem; border: 1px solid #334155;" />
            <figcaption style="font-size: 0.75rem; color: #94a3b8; margin-top: 0.35rem;">${file.name}</figcaption>
          </figure>
          <p><br/></p>
        `;
        document.execCommand("insertHTML", false, imgHtml);
      } else if (file.type.startsWith("video/")) {
        // Mendukung MP4, WebM, OGG
        const videoHtml = `
          <div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;">
            <video controls src="${localUrl}" style="width: 100%; display: block;"></video>
          </div>
          <p><br/></p>
        `;
        document.execCommand("insertHTML", false, videoHtml);
      }
    });

    saveSelection();
    syncContent();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      insertLocalFiles(e.target.files);
      e.target.value = ""; // Reset agar file yang sama bisa dipilih ulang jika perlu
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      insertLocalFiles(e.dataTransfer.files);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.files;
    if (items && items.length > 0) {
      e.preventDefault();
      insertLocalFiles(items);
    }
  };

  const insertLink = () => {
    if (isHtmlMode) return;
    restoreSelection();

    const sel = window.getSelection();
    const selectedText = sel ? sel.toString().trim() : "";

    const rawUrl = window.prompt("Masukkan URL tautan (contoh: https://intensegaming.id):");
    if (!rawUrl || !rawUrl.trim()) return;

    const finalUrl = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;

    if (selectedText) {
      const linkHtml = `<a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${selectedText}</a>`;
      document.execCommand("insertHTML", false, linkHtml);
    } else {
      const label = window.prompt("Masukkan teks yang ditampilkan untuk tautan:", finalUrl);
      const finalLabel = label && label.trim() ? label.trim() : finalUrl;
      const linkHtml = `<a href="${finalUrl}" target="_blank" rel="noopener noreferrer">${finalLabel}</a>&nbsp;`;
      document.execCommand("insertHTML", false, linkHtml);
    }

    saveSelection();
    syncContent();
  };

  const insertImageByUrl = () => {
    if (isHtmlMode) return;
    restoreSelection();

    const url = window.prompt("Masukkan URL gambar atau GIF (.jpg / .png / .gif / .webp):");
    if (!url || !url.trim()) return;

    const imgHtml = `
      <figure style="margin: 1rem 0;">
        <img src="${url.trim()}" alt="Media artikel" style="max-width: 100%; border-radius: 0.75rem; border: 1px solid #334155;" />
      </figure>
      <p><br/></p>
    `;
    document.execCommand("insertHTML", false, imgHtml);
    saveSelection();
    syncContent();
  };

  const insertVideoEmbed = () => {
    if (isHtmlMode) return;
    restoreSelection();

    const input = window.prompt(
      "Masukkan link YouTube (biasa/Shorts), Vimeo, file .mp4, atau tempel kode <iframe>:"
    );
    if (!input || !input.trim()) return;

    const trimmed = input.trim();
    let embedHtml = "";

    if (trimmed.toLowerCase().startsWith("<iframe")) {
      embedHtml = `
        <div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;">
          ${trimmed}
        </div>
        <p><br/></p>
      `;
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
        embedHtml = `
          <div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;">
            <iframe
              src="https://www.youtube.com/embed/${videoId}"
              title="YouTube video player"
              style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
            ></iframe>
          </div>
          <p><br/></p>
        `;
      }
    } else if (trimmed.includes("vimeo.com/")) {
      const vimeoId = trimmed.split("vimeo.com/")[1]?.split("?")[0] || "";
      if (vimeoId) {
        embedHtml = `
          <div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;">
            <iframe
              src="https://player.vimeo.com/video/${vimeoId}"
              style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
              allow="autoplay; fullscreen; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
          <p><br/></p>
        `;
      }
    } else if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
      embedHtml = `
        <div contenteditable="false" style="margin: 1rem 0; border-radius: 0.75rem; overflow: hidden; border: 1px solid #334155; background: #071019;">
          <video controls src="${trimmed}" style="width: 100%; display: block;"></video>
        </div>
        <p><br/></p>
      `;
    } else {
      embedHtml = `
        <div contenteditable="false" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 0.75rem; margin: 1rem 0; border: 1px solid #334155; background: #071019;">
          <iframe
            src="${trimmed}"
            style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"
            allowfullscreen
          ></iframe>
        </div>
        <p><br/></p>
      `;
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

  return (
    <div
      className={`bg-[#0A1622] border rounded-xl overflow-hidden transition-colors ${
        isDragging ? "border-[#FDE047] ring-2 ring-[#D4AF37]/40" : "border-slate-700"
      }`}
    >
      {/* Input File Tersembunyi untuk Upload Image, GIF & Video */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/ogg"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Toolbar Editor */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#132538] px-3 py-2.5 border-b border-slate-700">
        <div className="flex flex-wrap items-center gap-1">
          {/* Ukuran Font */}
          <select
            value={fontSize}
            onMouseDown={saveSelection}
            onChange={(e) => handleFontSizeChange(e.target.value)}
            disabled={isHtmlMode}
            title="Ukuran Font"
            className="bg-[#0A1622] text-xs font-semibold text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-[#D4AF37] disabled:opacity-40 cursor-pointer mr-1"
          >
            <option value="2">Font: Kecil</option>
            <option value="3">Font: Normal</option>
            <option value="4">Font: Sedang</option>
            <option value="5">Font: Besar</option>
            <option value="6">Font: Ekstra Besar</option>
          </select>

          {/* Heading H1 - H3 */}
          <button
            type="button"
            onClick={() => applyFormat("formatBlock", "H1")}
            disabled={isHtmlMode}
            title="Heading 1"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("formatBlock", "H2")}
            disabled={isHtmlMode}
            title="Heading 2"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("formatBlock", "H3")}
            disabled={isHtmlMode}
            title="Heading 3"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Bold, Italic, Underline, Strikethrough */}
          <button
            type="button"
            onClick={() => applyFormat("bold")}
            disabled={isHtmlMode}
            title="Tebal (Bold)"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("italic")}
            disabled={isHtmlMode}
            title="Miring (Italic)"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("underline")}
            disabled={isHtmlMode}
            title="Garis Bawah (Underline)"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Underline className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => applyFormat("strikeThrough")}
            disabled={isHtmlMode}
            title="Coret Teks (Strikethrough)"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Strikethrough className="w-4 h-4" />
          </button>

          <span className="w-px h-5 bg-slate-700 mx-1" />

          {/* Tombol Upload File Langsung (Image / GIF / Video) */}
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={() => fileInputRef.current?.click()}
            disabled={isHtmlMode}
            title="Upload Gambar, GIF, atau Video dari Perangkat"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-[#D4AF37]/15 text-[#FDE047] border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#0A1622] disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Media
          </button>

          {/* Link, Kutipan, Tabel, Gambar URL, Embed Video, Hapus Format */}
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={insertLink}
            disabled={isHtmlMode}
            title="Sisipkan Tautan (Insert Link)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            Link
          </button>
          <button
            type="button"
            onClick={() => applyFormat("formatBlock", "BLOCKQUOTE")}
            disabled={isHtmlMode}
            title="Kutipan (Blockquote)"
            className="p-2 rounded-lg text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={insertTable}
            disabled={isHtmlMode}
            title="Sisipkan Tabel"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Table className="w-3.5 h-3.5 text-[#D4AF37]" />
            Tabel
          </button>
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={insertImageByUrl}
            disabled={isHtmlMode}
            title="Sisipkan Gambar/GIF via URL"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
            URL Gambar
          </button>
          <button
            type="button"
            onMouseDown={saveSelection}
            onClick={insertVideoEmbed}
            disabled={isHtmlMode}
            title="Embed Video (YouTube, Vimeo, MP4, Iframe)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-[#FDE047] hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Video className="w-3.5 h-3.5 text-[#D4AF37]" />
            Embed Video
          </button>
          <button
            type="button"
            onClick={clearFormatting}
            disabled={isHtmlMode}
            title="Hapus Format Teks"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-rose-400 hover:bg-[#0A1622] disabled:opacity-40 cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            Hapus Format
          </button>
        </div>

        {/* Tombol Toggle Kode HTML */}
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

      {/* Info Bar Drag & Drop */}
      {!isHtmlMode && (
        <div className="bg-[#071019] px-4 py-1.5 border-b border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
          <span>
            Mendukung klik <strong>Upload Media</strong>, <strong>Drag &amp; Drop</strong> file (JPG, PNG, WebP, GIF, MP4), atau <strong>Paste</strong> langsung dari clipboard.
          </span>
        </div>
      )}

      {/* Area Penulisan */}
      {isHtmlMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={14}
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
          className="min-h-[340px] p-5 text-base text-slate-200 focus:outline-none leading-relaxed space-y-3 [&_h1]:text-2xl [&_h1]:font-black [&_h1]:text-white [&_h1]:mt-4 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-white [&_h2]:mt-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#FDE047] [&_a]:text-[#FDE047] [&_a]:underline [&_a]:font-semibold [&_u]:underline [&_s]:line-through [&_strike]:line-through [&_font[size='2']]:text-xs [&_font[size='3']]:text-base [&_font[size='4']]:text-lg [&_font[size='5']]:text-xl [&_font[size='6']]:text-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-[#D4AF37] [&_blockquote]:bg-[#132538] [&_blockquote]:p-3 [&_blockquote]:italic [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_th]:border [&_th]:border-slate-700 [&_th]:bg-[#132538] [&_th]:text-[#FDE047] [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-slate-700 [&_td]:p-2"
        />
      )}
    </div>
  );
}
