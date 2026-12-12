"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { canCreateArticle, saveAuthSession } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const switchMode = (targetMode: "login" | "register") => {
    setMode(targetMode);
    setErrorMsg(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === "register") {
      if (username.trim().length < 3) {
        setErrorMsg("Username minimal 3 karakter.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Password minimal 6 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Konfirmasi password tidak cocok.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? `${API_URL}/auth/register` : `${API_URL}/auth/login`;

      const payload =
        mode === "register"
          ? { username: username.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Terjadi kesalahan autentikasi.");
      }

      // Simpan sesi user & token ke localStorage dan sinkronkan seluruh UI
      saveAuthSession(data.user || null, data.accessToken || null);

      // Arahkan ke CMS jika role staf redaksi, atau ke Profil jika pembaca
      if (canCreateArticle(data.user)) {
        router.push("/admin");
      } else {
        router.push("/profile");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Gagal terhubung ke server backend (port 4000).";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-[#D4AF37] mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>

        <div className="bg-[#132538] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#D4AF37] mb-1">
              <ShieldCheck className="w-4 h-4" />
              Intense Gaming ID
            </span>
            <h1 className="text-2xl font-black text-white">
              {mode === "login" ? "Masuk ke Akun" : "Daftar Akun Baru"}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {mode === "login"
                ? "Kumpulkan EXP baca artikel, klaim badge, dan beri skor review."
                : "Buat akun gratis dan langsung dapatkan bonus +50 EXP pertama!"}
            </p>
          </div>

          {/* Tab Switcher Masuk / Daftar */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#0A1622] p-1.5 rounded-xl border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-[#D4AF37] text-[#0A1622]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                mode === "register"
                  ? "bg-[#D4AF37] text-[#0A1622]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Registrasi
            </button>
          </div>

          {/* Pesan Error */}
          {errorMsg && (
            <div className="mb-5 flex items-start gap-2.5 bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold p-3.5 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Username / Gamertag
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: IzzanGamer"
                    className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 pl-10 pr-10 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password di atas"
                    className="w-full bg-[#0A1622] text-sm text-white placeholder-slate-500 pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#D4AF37] hover:bg-[#FDE047] disabled:opacity-60 text-[#0A1622] font-extrabold text-sm py-3 rounded-xl transition-colors cursor-pointer mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memproses...
                </>
              ) : mode === "login" ? (
                <>
                  <LogIn className="w-4 h-4" />
                  Masuk Sekarang
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Buat Akun & Klaim +50 EXP
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
