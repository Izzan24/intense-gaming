import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Penafian editorial, independensi ulasan, informasi harga promo game, dan hak cipta di Intense Gaming.",
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <article className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-10 space-y-5 text-sm text-slate-300 leading-relaxed">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
          <AlertTriangle className="w-4 h-4" />
          Penafian Editorial
        </span>
        <h1 className="text-3xl font-black text-white">Disclaimer</h1>

        <h2 className="text-lg font-extrabold text-white pt-2">
          1. Akurasi Berita &amp; Harga Promo
        </h2>
        <p>
          Seluruh informasi diskon dan game gratis pada halaman Radar Deals diambil dari sumber toko resmi (Steam, Epic Games Store, PlayStation Store). Harga akhir dan masa berlaku promo dapat berubah sewaktu-waktu sesuai kebijakan masing-masing platform.
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          2. Independensi Penilaian (Editor vs Community Score)
        </h2>
        <p>
          Skor Editor mencerminkan opini profesional tim penguji redaksi pada saat artikel diterbitkan, sedangkan Community Score merupakan agregasi penilaian pembaca dan tidak mewakili sikap resmi redaksi.
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          3. Merek Dagang &amp; Hak Cipta
        </h2>
        <p>
          Seluruh nama game, logo penerbit, tangkapan layar resmi, dan cuplikan video yang ditampilkan merupakan hak milik pemegang merek masing-masing dan digunakan untuk tujuan peliputan jurnalistik serta ulasan media.
        </p>
      </article>
    </div>
  );
}
