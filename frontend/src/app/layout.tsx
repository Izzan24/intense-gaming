import type { Metadata } from "next";
import Link from "next/link";
import { Search, Flame, User, Trophy } from "lucide-react";
import "./globals.css";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any;
    }
  }
}

export const metadata: Metadata = {
  title: "Intense Gaming | Berita Game, Tech, Comics & Anime",
  description: "Portal berita gaming, teknologi, komik, anime, dan info diskon game terkini.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navMenus = [
    { name: "Gaming", href: "/category/gaming" },
    { name: "Tech", href: "/category/tech" },
    { name: "Comics", href: "/category/comics" },
    { name: "Anime", href: "/category/anime" },
    { name: "Deals", href: "/deals", highlight: true },
  ];

  return (
    <html lang="id">
      <body className="bg-[#0A1622] text-slate-100 antialiased min-h-screen flex flex-col">
        {/* NAVBAR UTAMA */}
        <header className="sticky top-0 z-50 bg-[#0A1622]/95 backdrop-blur border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Logo Brand */}
            <Link href="/" className="flex items-center gap-3 shrink-0">
              <img
                src="/intense-putih.png"
                alt="Intense Gaming"
                className="h-30 w-auto object-contain"
              />
            </Link>

            {/* Menu Kategori */}
            <nav className="hidden md:flex items-center gap-6">
              {navMenus.map((menu) => (
                <Link
                  key={menu.name}
                  href={menu.href}
                  className={`text-sm font-semibold tracking-wide transition-colors ${
                    menu.highlight
                      ? "text-[#FDE047] hover:text-white flex items-center gap-1"
                      : "text-slate-300 hover:text-[#D4AF37]"
                  }`}
                >
                  {menu.highlight && <Flame className="w-4 h-4 text-[#D4AF37]" />}
                  {menu.name}
                </Link>
              ))}
            </nav>

            {/* Pencarian & Tombol Akun */}
            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari berita, game..."
                  className="bg-[#132538] text-sm text-white placeholder-slate-400 pl-9 pr-4 py-1.5 rounded-full border border-slate-700 focus:outline-none focus:border-[#D4AF37] w-44 lg:w-60"
                />
              </div>

              {/* Pintasan Profil & EXP */}
              <Link
                href="/profile"
                title="Profil & EXP"
                className="flex items-center gap-1.5 bg-[#132538] hover:border-[#D4AF37] text-[#FDE047] font-bold text-xs px-3 py-2 rounded-full border border-slate-700 transition-colors"
              >
                <Trophy className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Lv.7</span>
              </Link>

              {/* Link ke Halaman Masuk & Daftar */}
              <Link
                href="/login"
                className="flex items-center gap-1.5 bg-[#D4AF37] hover:bg-[#FDE047] text-[#0A1622] font-bold text-xs px-3.5 py-2 rounded-full transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                Masuk
              </Link>
            </div>
          </div>
        </header>

        {/* KONTEN HALAMAN */}
        <main className="flex-1">{children}</main>

        {/* FOOTER */}
        <footer className="bg-[#071019] border-t border-slate-800 mt-16 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">
                INTENSE <span className="text-[#D4AF37]">GAMING</span>
              </span>
              <span>— intensegaming.id</span>
            </div>
            <p>© {new Date().getFullYear()} Intense Gaming. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}