"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Flame,
  Search,
  Trophy,
  User,
  LogOut,
  PenSquare,
  Menu,
  X,
  Award,
} from "lucide-react";
import {
  canCreateArticle,
  clearAuthSession,
  getStoredUser,
  IntenseUser,
} from "@/lib/auth";
import BrandLogo from "@/components/BrandLogo";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<IntenseUser | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const syncUser = () => {
    setUser(getStoredUser());
  };

  useEffect(() => {
    setMounted(true);
    syncUser();

    window.addEventListener("storage", syncUser);
    window.addEventListener("intense-auth-change", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("intense-auth-change", syncUser);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    router.push("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const allowCms = canCreateArticle(user);

  const navLinks = [
    { label: "Gaming", href: "/category/gaming" },
    { label: "Tech", href: "/category/tech" },
    { label: "Comics", href: "/category/comics" },
    { label: "Anime", href: "/category/anime" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#0A1622]/95 backdrop-blur-md border-b border-slate-800/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <BrandLogo className="h-10 sm:h-11" />
        </Link>

        {/* Menu Kanal Desktop */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-bold text-slate-300">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors ${
                  active ? "text-[#FDE047]" : "hover:text-[#FDE047]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/deals"
            className={`inline-flex items-center gap-1 transition-colors ${
              pathname === "/deals"
                ? "text-[#FDE047]"
                : "text-[#D4AF37] hover:text-[#FDE047]"
            }`}
          >
            <Flame className="w-4 h-4" />
            Deals
          </Link>
          <Link
            href="/leaderboard"
            className={`inline-flex items-center gap-1 transition-colors ${
              pathname === "/leaderboard"
                ? "text-[#FDE047]"
                : "hover:text-[#FDE047]"
            }`}
          >
            <Award className="w-4 h-4 text-[#D4AF37]" />
            Leaderboard
          </Link>
        </nav>

        {/* Pencarian & Status Akun */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="relative hidden sm:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita, game, tag..."
              className="w-44 lg:w-60 bg-[#132538] text-xs text-white placeholder-slate-400 pl-9 pr-4 py-2 rounded-full border border-slate-700/80 focus:outline-none focus:border-[#D4AF37]"
            />
          </form>

          {mounted && user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                title={`Profil ${user.username} • ${user.exp || 0} EXP`}
                className="inline-flex items-center gap-1.5 bg-[#132538] hover:bg-[#1b334d] border border-[#D4AF37]/70 text-[#FDE047] text-xs font-extrabold px-3 py-1.5 rounded-full transition-colors"
              >
                <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" />
                Lv.{user.level || 1}
              </Link>

              {allowCms && (
                <Link
                  href="/admin"
                  title="Editorial Studio (CMS)"
                  className="inline-flex items-center gap-1 bg-[#132538] hover:bg-[#D4AF37] text-[#FDE047] hover:text-[#0A1622] border border-[#D4AF37] text-xs font-extrabold px-3 py-1.5 rounded-full transition-colors"
                >
                  <PenSquare className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">CMS</span>
                </Link>
              )}

              <Link
                href="/profile"
                className="hidden sm:inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-3.5 py-1.5 rounded-full transition-opacity hover:opacity-90"
              >
                <User className="w-3.5 h-3.5" />
                {user.username}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Keluar Akun"
                className="hidden sm:inline-flex p-2 rounded-full bg-[#132538] hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 bg-linear-to-r from-[#D4AF37] to-[#FDE047] text-[#0A1622] text-xs font-extrabold px-4 py-2 rounded-full transition-opacity hover:opacity-90"
            >
              <User className="w-3.5 h-3.5" />
              Masuk
            </Link>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu navigasi"
            className="lg:hidden p-2 rounded-xl bg-[#132538] border border-slate-700 text-slate-200 hover:text-[#FDE047] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#071019] px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative sm:hidden">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita, game, tag..."
              className="w-full bg-[#132538] text-xs text-white placeholder-slate-400 pl-9 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-[#D4AF37]"
            />
          </form>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-2.5 rounded-xl bg-[#132538] border border-slate-800 text-slate-200 hover:border-[#D4AF37] hover:text-[#FDE047]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/deals"
              className="px-3.5 py-2.5 rounded-xl bg-[#132538] border border-[#D4AF37]/40 text-[#FDE047] flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5" />
              Radar Deals
            </Link>
            <Link
              href="/leaderboard"
              className="px-3.5 py-2.5 rounded-xl bg-[#132538] border border-slate-800 text-slate-200 flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
              Leaderboard
            </Link>
          </div>

          {mounted && user && (
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <Link
                href="/profile"
                className="text-xs font-bold text-[#FDE047] flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                {user.username} (Lv.{user.level || 1})
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-xs font-bold text-rose-400 flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
