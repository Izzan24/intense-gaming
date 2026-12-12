import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Award, Users, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us — Tentang Redaksi Intense Gaming",
  description:
    "Mengenal visi, misi, tim editorial, dan standar peninjauan independen Intense Gaming.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <div className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-10 space-y-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
          <ShieldCheck className="w-4 h-4" />
          Tentang Kami
        </span>
        <h1 className="text-3xl font-black text-white">
          Intense Gaming — Media Independen Gaming, Tech, Comics &amp; Anime
        </h1>
        <p className="text-slate-300 leading-relaxed">
          Didirikan pada tahun 2026, <strong className="text-white">Intense Gaming</strong> hadir sebagai portal informasi dan komunitas bagi gamer, antusias teknologi hardware PC, penggemar komik, serta penikmat anime di Indonesia.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#0A1622] border border-slate-800 rounded-xl p-5">
            <Award className="w-5 h-5 text-[#D4AF37] mb-2" />
            <h2 className="text-base font-extrabold text-white mb-1">
              Standar Ulasan Independen
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Setiap Editor Score diberikan berdasarkan pengujian langsung tanpa campur tangan sponsor atau penerbit game. Pembaca juga memiliki suara setara melalui Community Score.
            </p>
          </div>
          <div className="bg-[#0A1622] border border-slate-800 rounded-xl p-5">
            <Users className="w-5 h-5 text-[#D4AF37] mb-2" />
            <h2 className="text-base font-extrabold text-white mb-1">
              Komunitas &amp; Transparansi
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Melalui sistem gamifikasi EXP, lencana prestasi, Spoiler-Free Mode, dan Radar Promo harian, kami merancang pengalaman membaca yang adil dan interaktif.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
