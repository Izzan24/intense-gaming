"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, Send, CheckCircle2, Building2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Redaksi & Press Release");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 bg-[#132538] border border-slate-800 rounded-2xl p-6 space-y-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
            <Mail className="w-4 h-4" />
            Hubungi Kami
          </span>
          <h1 className="text-2xl font-black text-white">
            Redaksi &amp; Kerja Sama Iklan
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Kirimkan press release game, permohonan review code, laporan koreksi artikel, atau penawaran sponsor banner melalui saluran resmi kami.
          </p>
          <div className="space-y-3 pt-2 text-xs text-slate-300">
            <div className="bg-[#0A1622] border border-slate-800 rounded-xl p-3.5">
              <p className="font-bold text-[#FDE047]">Email Redaksi</p>
              <p className="text-slate-300 mt-0.5">redaksi@intensegaming.id</p>
            </div>
            <div className="bg-[#0A1622] border border-slate-800 rounded-xl p-3.5">
              <p className="font-bold text-[#FDE047] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Iklan &amp; Partnership
              </p>
              <p className="text-slate-300 mt-0.5">ads@intensegaming.id</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-[#132538] border border-slate-800 rounded-2xl p-6">
          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h2 className="text-xl font-extrabold text-white">
                Pesan Berhasil Terkirim!
              </h2>
              <p className="text-xs text-slate-300">
                Terima kasih telah menghubungi tim Intense Gaming. Kami akan meninjau pesan Anda dalam 1×24 jam kerja.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 bg-[#D4AF37] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
              >
                Kirim Pesan Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Nama Lengkap / Studio
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Email Aktif
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Topik Pesan
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option>Redaksi &amp; Press Release</option>
                  <option>Penawaran Iklan &amp; Sponsor</option>
                  <option>Koreksi Konten / Hak Cipta</option>
                  <option>Masukan Komunitas</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Pesan
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#0A1622] text-sm text-white px-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-extrabold text-xs py-3 rounded-xl cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kirim Pesan
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
