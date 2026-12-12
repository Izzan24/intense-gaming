import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Kebijakan privasi pengguna, penggunaan cookie, analitik, dan iklan Google AdSense di Intense Gaming.",
};

export default function PrivacyPolicyPage() {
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
          <Lock className="w-4 h-4" />
          Kebijakan Privasi
        </span>
        <h1 className="text-3xl font-black text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-400">
          Terakhir diperbarui: Desember 2026
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          1. Informasi yang Kami Kumpulkan
        </h2>
        <p>
          Saat Anda mendaftar di Intense Gaming, kami menyimpan alamat email, username, serta data aktivitas komunitas (EXP, level, skor ulasan, bookmark, dan komentar) melalui layanan autentikasi aman.
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          2. Cookie &amp; Penyimpanan Lokal
        </h2>
        <p>
          Kami menggunakan penyimpanan lokal browser (<em>localStorage</em> dan <em>sessionStorage</em>) untuk menjaga sesi masuk Anda serta menerapkan pembatasan frekuensi pop-up promosi (Frequency Capping) agar kenyamanan membaca tetap terjaga.
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          3. Mitra Iklan &amp; Google AdSense
        </h2>
        <p>
          Penayangan iklan pihak ketiga termasuk Google AdSense dapat menggunakan cookie untuk menampilkan iklan yang relevan berdasarkan kunjungan sebelumnya. Anda dapat mengelola preferensi iklan personalisasi melalui Pengaturan Iklan Google.
        </p>

        <h2 className="text-lg font-extrabold text-white pt-2">
          4. Hak Pengguna
        </h2>
        <p>
          Anda berhak meminta pembaruan atau penghapusan data akun Anda kapan saja dengan menghubungi redaksi melalui{" "}
          <Link href="/contact" className="text-[#FDE047] underline">
            halaman Contact Us
          </Link>
          .
        </p>
      </article>
    </div>
  );
}
